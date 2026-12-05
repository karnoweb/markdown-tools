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

		document.getElementById('doc-template').addEventListener('change', function () {
			var key = this.value;
			if (!key || !api) return;
			api.createDoc(TEMPLATES[key] || TEMPLATES.blank, null, {});
			this.value = '';
		});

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
