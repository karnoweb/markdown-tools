/* ── 90-init.js ──
   Preview-post hook composition, global UI bindings, initRtlmdExtras(). */
	function hookRenderPreview() {
		window.rtlmdAfterPreview = function () {
			renderFrontMatterBanner();
			decorateReadMarks();
			// Always (re)build the TOC list, even when the setting is off —
			// otherwise the toggle button/panel has nothing to show once re-enabled.
			buildTocFromHtml();
			updateWordCount();
			syncLineNumbers();
			liveAfterPreview();
			scrollPendingReadMark();
			if (typeof window.rtlmdRefreshFind === 'function') window.rtlmdRefreshFind();
		};
	}

	function bindUi() {
		document.getElementById('btn-settings').addEventListener('click', openSettings);
		var tocCloseBtn = document.getElementById('toc-close');
		if (tocCloseBtn) tocCloseBtn.addEventListener('click', closeToc);
		var tocToggleBtn = document.getElementById('toc-toggle');
		if (tocToggleBtn) tocToggleBtn.addEventListener('click', toggleToc);
		document.getElementById('settings-form').addEventListener('submit', function (e) {
			e.preventDefault();
			saveSettingsFromDialog();
		});
		document.getElementById('btn-find-toggle').addEventListener('click', function () {
			var panel = document.getElementById('find-panel');
			toggleFindPanel(panel && panel.classList.contains('hidden'));
		});
		document.getElementById('find-next').addEventListener('click', function () { applyFind('next'); });
		document.getElementById('find-prev').addEventListener('click', function () { applyFind('prev'); });
		document.getElementById('find-replace-one').addEventListener('click', function () { runReplace(false); });
		document.getElementById('find-replace-all').addEventListener('click', function () { runReplace(true); });
		document.getElementById('find-close').addEventListener('click', function () { toggleFindPanel(false); });
		var findInput = document.getElementById('find-input');
		if (findInput) {
			findInput.addEventListener('input', function () {
				findState.idx = 0;
				applyFind('same');
			});
			findInput.addEventListener('keydown', function (e) {
				if (e.key === 'Enter') {
					e.preventDefault();
					applyFind(e.shiftKey ? 'prev' : 'next');
				} else if (e.key === 'Escape') {
					e.preventDefault();
					toggleFindPanel(false);
				}
			});
		}
		var findCase = document.getElementById('find-case');
		if (findCase) {
			findCase.addEventListener('change', function () {
				findState.idx = 0;
				applyFind('same');
			});
		}
		bindReadMarks();

		document.getElementById('doc-search').addEventListener('input', function () {
			filterDocList(this.value);
		});

		document.getElementById('doc-open-folder').addEventListener('click', openFolderFromDisk);
		document.getElementById('doc-backup-export').addEventListener('click', exportBackup);
		document.getElementById('doc-backup-import').addEventListener('change', function (e) {
			var f = e.target.files && e.target.files[0];
			if (f) importBackup(f);
			e.target.value = '';
		});

		document.getElementById('sidebar-more').addEventListener('click', function (e) {
			var btn = e.target.closest('[data-template]');
			if (!btn || !api) return;
			api.createDoc(TEMPLATES[btn.getAttribute('data-template')] || TEMPLATES.blank, null, {});
		});
		document.getElementById('doc-template-new').addEventListener('click', saveUserTemplate);
		renderUserTemplates();

		var viewSel = document.getElementById('header-viewmode');
		if (viewSel) {
			viewSel.addEventListener('change', function () {
				applyViewMode(viewSel.value);
			});
		}
		bindMoreMenus();

		document.getElementById('btn-copy-doc').addEventListener('click', copyActiveDocument);
		document.getElementById('btn-clear').addEventListener('click', clearActiveDocument);
		document.getElementById('btn-restore-snapshot').addEventListener('click', openSnapshotDialog);

		document.addEventListener('keydown', function (e) {
			if ((e.ctrlKey || e.metaKey) && e.code === 'KeyF') {
				e.preventDefault();
				toggleFindPanel(true);
			}
			if ((e.ctrlKey || e.metaKey) && e.code === 'KeyH') {
				e.preventDefault();
				toggleFindPanel(true);
				var rep = document.getElementById('replace-input');
				if (rep && getComputedStyle(rep).display !== 'none') rep.focus();
			}
			if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
				var panel = document.getElementById('find-panel');
				if (panel && !panel.classList.contains('hidden')) {
					e.preventDefault();
					toggleFindPanel(false);
				}
			}
		});

		var ta = document.querySelector('#textbox textarea');
		if (ta) {
			ta.addEventListener('keydown', function (e) {
				if (e.key !== 'Tab' || e.ctrlKey || e.metaKey || e.altKey) return;
				e.preventDefault();
				var start = ta.selectionStart;
				var end = ta.selectionEnd;
				var val = ta.value;
				var insert = '  ';
				ta.value = val.slice(0, start) + insert + val.slice(end);
				ta.selectionStart = ta.selectionEnd = start + insert.length;
				if (api) api.onEditorChange();
			});
		}
	}

	function readUserTemplates() {
		try {
			var list = JSON.parse(storageGet('rtlmd-user-templates', '[]'));
			return Array.isArray(list) ? list : [];
		} catch (e) {
			return [];
		}
	}

	function renderUserTemplates() {
		var host = document.getElementById('user-template-list');
		if (!host) return;
		host.innerHTML = '';
		readUserTemplates().forEach(function (tpl) {
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'more-menu-item';
			btn.textContent = tpl.name || t('templateNew');
			btn.addEventListener('click', function () {
				if (!api) return;
				api.createDoc(tpl.content || '', tpl.name || null, {});
			});
			host.appendChild(btn);
		});
	}

	function saveUserTemplate() {
		if (!api) return;
		var name = window.prompt(t('templateNamePrompt'), '');
		if (name === null) return;
		name = String(name).trim().slice(0, 40);
		if (!name) return;
		api.persistActiveFromEditor({ silentList: true });
		var ed = api.getEditor();
		var content = ed && ed.length ? ed.val() : '';
		var list = readUserTemplates();
		list.push({ id: api.uid(), name: name, content: content });
		storageSet('rtlmd-user-templates', JSON.stringify(list));
		renderUserTemplates();
	}

	function placeMoreMenu(menu) {
		var panel = menu.querySelector('.more-menu-panel');
		var sum = menu.querySelector('summary');
		if (!panel || !sum) return;
		var rect = sum.getBoundingClientRect();
		var width = Math.max(panel.offsetWidth, 184);
		var left = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8));
		panel.style.left = left + 'px';
		panel.style.top = (rect.bottom + 4) + 'px';
		var height = panel.offsetHeight;
		if (rect.bottom + 4 + height > window.innerHeight - 8) {
			panel.style.top = Math.max(8, rect.top - height - 4) + 'px';
		}
	}

	function bindMoreMenus() {
		document.addEventListener('toggle', function (e) {
			var menu = e.target;
			if (!menu.classList || !menu.classList.contains('more-menu')) return;
			if (!menu.open) return;
			document.querySelectorAll('details.more-menu[open]').forEach(function (other) {
				if (other !== menu) other.removeAttribute('open');
			});
			placeMoreMenu(menu);
		}, true);
		document.addEventListener('click', function (e) {
			if (e.target.closest('details.more-menu')) return;
			document.querySelectorAll('details.more-menu[open]').forEach(function (menu) {
				menu.removeAttribute('open');
			});
		});
	}

	window.rtlmdOnDiskSaved = function (doc) {
		if (!doc || doc.pinned) return;
		var snaps = doc.snapshots || [];
		if (snaps[0] && snaps[0].content === doc.content) return;
		pushSnapshot(doc, 'disk-save');
	};

	window.initRtlmdExtras = function (rtlmdApi) {
		api = rtlmdApi;
		hookRenderPreview();
		applyI18n();
		applySpellcheckPref();
		setupAutosave();
		bindUi();
		bindImagePasteDrop();
		bindLineNumbers();
		syncLineNumbers();
		updateWordCount();
		syncTocVisibility();
		applyViewMode(storageGet(VIEW_MODE_KEY, 'split'), true);
		if (api.renderPreview) api.renderPreview();
	};
