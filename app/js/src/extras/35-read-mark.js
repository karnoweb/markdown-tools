/* ── 35-read-mark.js ──
   One continue-reading mark per document, stored as normalized heading text. */
	function normalizeReadMark(text) {
		return String(text || '').replace(/\s+/g, ' ').trim();
	}

	function stripPreviewChrome(root) {
		if (!root || !root.querySelectorAll) return;
		var marks = root.querySelectorAll('mark.find-hit');
		for (var i = marks.length - 1; i >= 0; i--) {
			var m = marks[i];
			var parent = m.parentNode;
			if (!parent) continue;
			while (m.firstChild) parent.insertBefore(m.firstChild, m);
			parent.removeChild(m);
		}
		var btns = root.querySelectorAll('.read-mark-btn');
		for (var j = btns.length - 1; j >= 0; j--) {
			if (btns[j].parentNode) btns[j].parentNode.removeChild(btns[j]);
		}
	}

	function decorateReadMarks() {
		var out = document.getElementById('output');
		if (!out) return;
		var doc = api && api.findDoc(api.docsState.activeId);
		var mark = doc && doc.readMark ? normalizeReadMark(doc.readMark) : '';
		var stale = out.querySelectorAll('.read-mark-btn');
		for (var s = 0; s < stale.length; s++) {
			if (stale[s].parentNode) stale[s].parentNode.removeChild(stale[s]);
		}
		var markLabel = typeof window.rtlmdT === 'function' ? window.rtlmdT('readMark') : 'Continue from here';
		var clearLabel = typeof window.rtlmdT === 'function' ? window.rtlmdT('readMarkClear') : 'Clear continue mark';
		var heads = out.querySelectorAll('h1, h2, h3, h4');
		heads.forEach(function (h) {
			var label = normalizeReadMark(h.getAttribute('data-read-label') || h.textContent);
			h.setAttribute('data-read-label', label);
			var on = !!(label && label === mark);
			h.classList.toggle('is-read-mark', on);
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'read-mark-btn';
			btn.setAttribute('contenteditable', 'false');
			btn.setAttribute('aria-pressed', on ? 'true' : 'false');
			btn.setAttribute('aria-label', on ? clearLabel : markLabel);
			btn.title = on ? clearLabel : markLabel;
			h.insertBefore(btn, h.firstChild);
		});
		syncReadMarkJump();
	}

	function toggleReadMark(h) {
		if (!api || !h) return;
		var doc = api.findDoc(api.docsState.activeId);
		if (!doc) return;
		var label = h.getAttribute('data-read-label') || '';
		if (!label) return;
		doc.readMark = normalizeReadMark(doc.readMark) === label ? '' : label;
		api.writeDocs(api.docsState.items);
		decorateReadMarks();
		if (typeof buildTocFromHtml === 'function') buildTocFromHtml();
	}

	function syncReadMarkJump() {
		var btn = document.getElementById('btn-read-mark-jump');
		if (!btn) return;
		var doc = api && api.findDoc(api.docsState.activeId);
		btn.classList.toggle('hidden', !(doc && normalizeReadMark(doc.readMark)));
	}

	function scrollToReadMark() {
		if (!api) return;
		var doc = api.findDoc(api.docsState.activeId);
		if (!doc || !doc.readMark) return;
		var want = normalizeReadMark(doc.readMark);
		var out = document.getElementById('output');
		if (!out) return;
		var heads = out.querySelectorAll('h1, h2, h3, h4');
		for (var i = 0; i < heads.length; i++) {
			if (heads[i].getAttribute('data-read-label') === want) {
				heads[i].scrollIntoView({ block: 'start' });
				return;
			}
		}
	}

	function scrollPendingReadMark() {
		if (!window.rtlmdPendingReadScroll) return;
		window.rtlmdPendingReadScroll = false;
		scrollToReadMark();
	}

	function bindReadMarks() {
		var jump = document.getElementById('btn-read-mark-jump');
		if (jump && jump.getAttribute('data-bound') !== '1') {
			jump.setAttribute('data-bound', '1');
			jump.addEventListener('click', scrollToReadMark);
		}
		var out = document.getElementById('output');
		if (!out || out.getAttribute('data-read-mark-bound') === '1') return;
		out.setAttribute('data-read-mark-bound', '1');
		out.addEventListener('mousedown', function (e) {
			var btn = e.target.closest && e.target.closest('.read-mark-btn');
			if (!btn) return;
			e.preventDefault();
			e.stopPropagation();
		});
		out.addEventListener('click', function (e) {
			var btn = e.target.closest && e.target.closest('.read-mark-btn');
			if (!btn) return;
			e.preventDefault();
			e.stopPropagation();
			toggleReadMark(btn.closest('h1, h2, h3, h4'));
		});
	}
