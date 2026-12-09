/* Markdown Tools — generated bundle. DO NOT EDIT BY HAND.
 * Built by `npm run build:js` (scripts/build-js-bundle.mjs).
 * Edit the sources under app/js/src/{core,extras}/ and rebuild.
 */
(function () {
'use strict';

/* ===== src: app/js/src/core/00-constants.js ===== */
/* ── 00-constants.js ──
   Storage keys, vendor paths, theme/lang tables, tiny utils (normalizeLang, escapeHtml), content direction state. */

	var INIT_URL = 'initcontent.md';
	var STORAGE_KEY = 'rtlmd-content';
	var DOCS_KEY = 'rtlmd-docs';
	var ACTIVE_ID_KEY = 'rtlmd-active-id';
	var GROUPS_KEY = 'rtlmd-groups';
	var ACTIVE_GROUP_KEY = 'rtlmd-active-group';
	var FOLDERS_KEY = 'rtlmd-folders';
	var ACTIVE_FOLDER_KEY = 'rtlmd-active-folder';
	var SIDEBAR_KEY = 'rtlmd-sidebar';
	var THEME_KEY = 'rtlmd-theme';
	var DIR_KEY = 'rtlmd-dir';
	var FONT_KEY = 'rtlmd-font-size';
	var FONT_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'];
	var FONT_FAMILY_KEY = 'rtlmd-font-family';
	var FONT_FAMILIES = ['vazirmatn', 'iranyekan', 'sahel', 'shabnam', 'samim', 'estedad', 'estedad-fd', 'parastoo', 'tanha', 'nahid', 'gandom', 'mikhak', 'mikhak-fd', 'nika', 'arad', 'behdad', 'ganjname', 'shahab', 'tahoma', 'system'];
	var FULLVIEW_KEY = 'rtlmd-fullview';
	var SCROLL_SYNC_KEY = 'rtlmd-scroll-sync';
	var PREFS_VER_KEY = 'rtlmd-prefs-ver';
	var PREFS_VER = '3';
	var MAX_DOCS = 40;
	var UNTITLED = 'Untitled';
	var MOBILE_MQ = '(max-width: 768px)';

	var pendingExternalFiles = [];
	/* In-memory File System Access handles (cannot survive JSON localStorage). */
	var fileHandlesByDocId = {};

	var MD_OPEN_TYPES = [
		{
			description: 'Markdown',
			accept: {
				'text/markdown': ['.md', '.markdown', '.mdown', '.mkd', '.mkdn'],
				'text/plain': ['.md', '.markdown', '.mdown', '.mkd', '.mkdn']
			}
		}
	];

	var DARK_THEMES = {
		dark: 1, night: 1, dracula: 1, dim: 1, nord: 1, sunset: 1,
		forest: 1, luxury: 1, coffee: 1, business: 1, halloween: 1,
		synthwave: 1, black: 1, cyberpunk: 1,
		'karnoweb-dark': 1,
		/* reading themes (generated in 00-tokens-base.css by scripts/gen-themes.mjs) */
		'github-dark': 1, 'github-dimmed': 1, 'one-dark': 1, 'tokyo-night': 1,
		'nord-polar': 1, 'dracula-night': 1, 'solarized-dark': 1, 'gruvbox-dark': 1,
		'rose-pine-moon': 1, 'catppuccin-mocha': 1, graphite: 1, 'oled-black': 1,
		'contrast-dark': 1
	};

	var VENDOR = 'assets/vendor/';
	var PRISM = VENDOR + 'prism/';
	var PRISM_THEME_DARK = PRISM + 'themes/prism-tomorrow.min.css';
	var PRISM_THEME_LIGHT = PRISM + 'themes/prism.min.css';

	var LANG_ALIASES = {
		js: 'javascript', ts: 'typescript', py: 'python', sh: 'bash',
		shell: 'bash', yml: 'yaml', md: 'markdown', html: 'markup',
		xml: 'markup', svg: 'markup'
	};

	function normalizeLang(lang) {
		if (!lang) return '';
		lang = String(lang).toLowerCase().trim();
		// fence info like "php", "js title", "12:path/file.php"
		var ext = lang.match(/\.([a-z0-9+#]+)$/);
		if (ext) {
			lang = ext[1];
		} else {
			var parts = lang.split(/[:\s|/\\]+/).filter(Boolean);
			lang = parts.length ? parts[parts.length - 1] : lang;
		}
		return LANG_ALIASES[lang] || lang.replace(/[^a-z0-9+#.-]/gi, '');
	}

	var BARE_MERMAID_HEADER_RE = /^\s*(?:%%\{[\s\S]*?\}%%\s*)*(?:flowchart(?:\s+(?:TB|TD|BT|RL|LR))?|graph\s+(?:TB|TD|BT|RL|LR)|sequenceDiagram|classDiagram(?:-v2)?|stateDiagram(?:-v2)?|erDiagram|gantt|journey|gitGraph|pie(?:\s+showData)?|mindmap|timeline|quadrantChart|sankey-beta|xychart-beta|block-beta|packet-beta|architecture-beta|C4Context|C4Container|C4Component|C4Dynamic|C4Deployment)\b/;

	function isBareMermaidBlock(text) {
		var s = String(text || '').trim();
		if (!s || s.indexOf('\n') === -1) return false;
		if (!BARE_MERMAID_HEADER_RE.test(s)) return false;
		return /-->|---|-\.-|==>|->>|-->>|\bsubgraph\b|\bparticipant\b|\bstate\b|\bsection\b|\|\|--|\}\|--/.test(s);
	}

	/* Custom marked renderers own escaping — without this, <?php ... $table-> eats the DOM as a bogus comment. */
	function escapeHtml(s) {
		return String(s)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;');
	}

	var contentDir = 'ltr';

	function migratePrefsOnce() {
		/* ponytail: one-shot product defaults bump (LTR + system theme) */
		if (storageGet(PREFS_VER_KEY, '') === PREFS_VER) return;
		storageSet(THEME_KEY, 'system');
		storageSet(DIR_KEY, 'ltr');
		storageSet(PREFS_VER_KEY, PREFS_VER);
	}

	function dirAttr() {
		return ' dir="' + contentDir + '"';
	}

	/* ── Smart RTL / Bidi & Arrow helpers (inspired by AI RTL) ── */
	var RTL_CHAR_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
	var RTL_CHAR_GLOBAL_RE = /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
	var LTR_CHAR_GLOBAL_RE = /[A-Za-z]/g;

	var UNICODE_ARROW_FLIP_MAP = {
		'→': '←',
		'⇒': '⇐',
		'⇛': '⇚',
		'⟶': '⟵',
		'⟹': '⟸',
		'➡': '⬅',
		'⮕': '⬅',
		'▶': '◀',
		'▷': '◁',
		'►': '◄',
		'▸': '◂',
		'▻': '◅',
		'⇨': '⇦',
		'⇾': '⇽',
		'↦': '↤',
		'↠': '↞',
		'↝': '↜',
		'↣': '↢',
		'⇀': '↼',
		'⇝': '⇜',
		'⇢': '⇠',
		'⤇': '⤆',
		'☞': '☜',
		'☛': '☚',
		'➜': '←',
		'➔': '←',
		'➝': '←',
		'➞': '←'
	};
	var UNICODE_ARROW_RE = new RegExp(Object.keys(UNICODE_ARROW_FLIP_MAP).join('|'), 'g');

	/* Technical tokens (acronyms like QR/RFID/API/OK, URLs, versions, numbers)
	   should not force LTR on a Persian sentence that starts with them. */
	function isTechnicalNeutralToken(token) {
		var clean = String(token || '').replace(/^[^\w\u0600-\u06FF]+|[^\w\u0600-\u06FF]+$/g, '');
		if (!clean) return true;
		if (RTL_CHAR_RE.test(clean)) return false;
		if (/^(?:https?:\/\/|www\.)\S+$/i.test(clean)) return true;
		if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return true;
		if (/^v?\d+(?:\.\d+)+(?:-[A-Za-z0-9._-]+)?$/i.test(clean)) return true;
		if (/^[\d\u06F0-\u06F9]+(?:[|/:.,%-][\d\u06F0-\u06F9A-Za-z]+)*$/.test(clean)) return true;
		if (/^[A-Z][A-Z0-9_-]{1,5}$/.test(clean)) return true;
		return false;
	}

	function detectSmartDir(text, fallbackDir) {
		var fb = fallbackDir || contentDir || 'ltr';
		var s = String(text || '').trim();
		if (!s) return fb;
		if (!RTL_CHAR_RE.test(s)) {
			var tokens = s.split(/\s+/);
			var hasRealLtrWord = false;
			for (var i = 0; i < tokens.length; i++) {
				if (/[A-Za-z]/.test(tokens[i]) && !isTechnicalNeutralToken(tokens[i])) {
					hasRealLtrWord = true;
					break;
				}
			}
			return hasRealLtrWord ? 'ltr' : fb;
		}
		var rtlMatches = s.match(RTL_CHAR_GLOBAL_RE);
		var rtlCount = rtlMatches ? rtlMatches.length : 0;
		var stripped = s.split(/\s+/).filter(function (tok) {
			return !isTechnicalNeutralToken(tok);
		}).join(' ');
		var ltrMatches = stripped.match(LTR_CHAR_GLOBAL_RE);
		var ltrCount = ltrMatches ? ltrMatches.length : 0;
		if (rtlCount >= ltrCount * 0.35) return 'rtl';
		var firstStrong = stripped.match(/[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFFA-Za-z]/);
		if (firstStrong && RTL_CHAR_RE.test(firstStrong[0])) return 'rtl';
		return fb === 'rtl' && rtlCount > 0 ? 'rtl' : 'ltr';
	}

	function flipArrowsInRtlText(text) {
		var s = String(text || '');
		if (!s) return s;
		s = s.replace(UNICODE_ARROW_RE, function (m) {
			return UNICODE_ARROW_FLIP_MAP[m] || m;
		});
		s = s
			.replace(/(^|\s)==>(?=\s|$)/g, '$1<==')
			.replace(/(^|\s)-->(?=\s|$)/g, '$1<--')
			.replace(/(^|\s)=>(?=\s|$)/g, '$1<=')
			.replace(/(^|\s)->(?=\s|$)/g, '$1<-');
		/* Guard compound ASCII numeric tokens like 3|4500 so UBA does not reverse them to 4500|3 in RTL */
		s = s.replace(/\u200E?\b(\d+(?:[|/:.-]\d+)+)\b\u200E?/g, '\u200E$1\u200E');
		return s;
	}

	function isHalfSpaceEvent(e) {
		if (!e) return false;
		if ((e.ctrlKey || e.metaKey) && e.shiftKey && !e.altKey &&
			(e.code === 'Digit2' || e.code === 'Numpad2' || e.key === '@' || e.key === '2')) {
			return true;
		}
		if (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && e.code === 'Space') {
			return true;
		}
		return false;
	}

	function insertHalfSpaceInTextarea(ta, onChanged) {
		if (!ta) return;
		var start = ta.selectionStart;
		var end = ta.selectionEnd;
		var val = ta.value || '';
		ta.value = val.slice(0, start) + '\u200C' + val.slice(end);
		ta.selectionStart = ta.selectionEnd = start + 1;
		if (typeof onChanged === 'function') onChanged();
	}

/* ===== src: app/js/src/core/10-markdown.js ===== */
/* ── 10-markdown.js ──
   marked renderers, DOMPurify config, parseMarkdown(), storage helpers, theme-resolution helpers. */
	var renderer = new marked.Renderer();

	renderer.heading = function (text, level) {
		return '<h' + level + dirAttr() + '>' + text + '</h' + level + '>';
	};

	renderer.paragraph = function (text) {
		return '<p' + dirAttr() + '>' + text + '</p>';
	};

	renderer.blockquote = function (quote) {
		return '<blockquote' + dirAttr() + '>' + quote + '</blockquote>';
	};

	renderer.listitem = function (text) {
		var task = /type=(["'])checkbox\1/.test(text);
		return '<li' + (task ? ' class="task-item"' : '') + dirAttr() + '>' + text + '</li>';
	};

	renderer.checkbox = function (checked) {
		return '<input type="checkbox"' + (checked ? ' checked' : '') + '> ';
	};

	renderer.list = function (body, ordered) {
		var tag = ordered ? 'ol' : 'ul';
		return '<' + tag + dirAttr() + '>' + body + '</' + tag + '>';
	};

	renderer.table = function (header, body) {
		return '<div class="table-scroll" tabindex="0" role="region" aria-label="Table">' +
			'<table' + dirAttr() + '><thead>' + header + '</thead><tbody>' + body + '</tbody></table></div>';
	};

	renderer.tablerow = function (content) {
		return '<tr>' + content + '</tr>';
	};

	renderer.tablecell = function (content, flags) {
		var tag = flags.header ? 'th' : 'td';
		var align = flags.align ? ' style="text-align:' + flags.align + '"' : '';
		return '<' + tag + align + dirAttr() + '>' + content + '</' + tag + '>';
	};

	renderer.code = function (code, lang) {
		var norm = normalizeLang(lang);
		var safe = escapeHtml(code);
		if (norm === 'mermaid' || (!norm && isBareMermaidBlock(code))) {
			return '<div class="mermaid-wrap" dir="ltr"><pre class="mermaid">' + safe + '</pre></div>';
		}
		var langAttr = norm || 'none';
		var label = norm
			? '<span class="code-lang" dir="ltr">' + escapeHtml(norm) + '</span>'
			: '';
		return '<pre dir="ltr" class="code-block language-' + langAttr + '">' +
			label +
			'<code dir="ltr" class="language-' + langAttr + '">' + safe + '</code></pre>';
	};

	renderer.codespan = function (code) {
		/* marked already HTML-escapes codespan text — don't escapeHtml again */
		return '<code dir="ltr" class="codespan">' + code + '</code>';
	};

	renderer.link = function (href, title, text) {
		var titleAttr = title ? ' title="' + title + '"' : '';
		return '<a href="' + href + '"' + titleAttr + dirAttr() + '>' + text + '</a>';
	};

	renderer.hr = function () {
		return '<hr' + dirAttr() + '>';
	};

	marked.setOptions({
		renderer: renderer,
		gfm: true,
		breaks: false
	});

	/* Security: marked() passes raw HTML typed by the document author straight through
	   (by design — that's how <br>, embedded images, etc. keep working). If the *content*
	   comes from an untrusted source (a shared/downloaded .md file, a pasted snippet, …),
	   that raw HTML can carry <script>, on*="" handlers, or javascript: URLs. Every render
	   pass is sanitized with DOMPurify using an explicit allow-list matched to exactly what
	   this app's renderer/preprocessors emit — nothing more. */
	var MD_SANITIZE_CONFIG = {
		ALLOWED_TAGS: [
			'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
			'strong', 'em', 'del', 's', 'a', 'span', 'div',
			'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
			'table', 'thead', 'tbody', 'tr', 'th', 'td',
			'img', 'input'
		],
		ALLOWED_ATTR: [
			'dir', 'class', 'href', 'title', 'alt', 'src', 'style',
			'type', 'checked', 'disabled', 'id', 'target', 'rel',
			'role', 'aria-label', 'aria-hidden', 'tabindex'
		],
		ALLOW_DATA_ATTR: true
	};

	function sanitizeMarkdownHtml(html) {
		if (typeof window.DOMPurify === 'undefined' || typeof window.DOMPurify.sanitize !== 'function') {
			/* ponytail: fail closed — if the sanitizer failed to load, never show
			   unsanitized HTML; fall back to plain escaped text instead. */
			return escapeHtml(String(html || ''));
		}
		return window.DOMPurify.sanitize(String(html || ''), MD_SANITIZE_CONFIG);
	}

	function enhanceRtlHtml(html) {
		if (typeof document === 'undefined' || !html) return html;
		var wrap = document.createElement('div');
		wrap.innerHTML = html;

		var tables = wrap.querySelectorAll('table');
		for (var t = 0; t < tables.length; t++) {
			var tbl = tables[t];
			var tblProbe = tbl.cloneNode(true);
			var tblStrip = tblProbe.querySelectorAll('pre, code, .mermaid-wrap, .katex, .katex-display, .math-block, .math-inline');
			for (var ts = 0; ts < tblStrip.length; ts++) tblStrip[ts].remove();
			var tblDir = detectSmartDir(tblProbe.textContent, contentDir);
			tbl.setAttribute('dir', tblDir);
			var cells = tbl.querySelectorAll('th, td');
			for (var c = 0; c < cells.length; c++) {
				cells[c].setAttribute('dir', tblDir);
			}
		}

		var blocks = wrap.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, blockquote');
		for (var i = 0; i < blocks.length; i++) {
			var el = blocks[i];
			if (el.closest('pre, code, .mermaid-wrap, .katex, .katex-display, .math-block, .math-inline')) continue;
			var probe = el.cloneNode(true);
			var strip = probe.querySelectorAll('pre, code, .mermaid-wrap, .katex, .katex-display, .math-block, .math-inline, ul, ol');
			for (var j = 0; j < strip.length; j++) strip[j].remove();
			var dir = detectSmartDir(probe.textContent, contentDir);
			el.setAttribute('dir', dir);
		}

		var lists = wrap.querySelectorAll('ul, ol');
		for (var l = 0; l < lists.length; l++) {
			var list = lists[l];
			if (list.closest('pre, code, .mermaid-wrap')) continue;
			var rtlItems = 0;
			var ltrItems = 0;
			var ch = list.children;
			for (var k = 0; k < ch.length; k++) {
				if (ch[k].tagName !== 'LI') continue;
				if (ch[k].getAttribute('dir') === 'rtl') rtlItems++;
				else if (ch[k].getAttribute('dir') === 'ltr') ltrItems++;
			}
			var listDir = rtlItems > 0 && rtlItems >= ltrItems ? 'rtl' : (ltrItems > 0 ? 'ltr' : contentDir);
			list.setAttribute('dir', listDir);
		}

		var walker = document.createTreeWalker(wrap, NodeFilter.SHOW_TEXT, null);
		var textNodes = [];
		while (walker.nextNode()) textNodes.push(walker.currentNode);
		for (var n = 0; n < textNodes.length; n++) {
			var tn = textNodes[n];
			var val = tn.nodeValue;
			if (!val) continue;
			var parent = tn.parentElement;
			if (!parent) continue;
			if (parent.closest('pre, .mermaid-wrap, .katex, .katex-display, .math-block, .math-inline, script, style')) continue;
			var inlineCode = parent.closest('code');
			if (inlineCode) {
				if (RTL_CHAR_RE.test(inlineCode.textContent || '')) {
					tn.nodeValue = flipArrowsInRtlText(val);
				}
				continue;
			}
			var dirHost = parent.closest('[dir]');
			var isRtlContext = RTL_CHAR_RE.test(val) ||
				(dirHost && dirHost.getAttribute('dir') === 'rtl' && RTL_CHAR_RE.test(dirHost.textContent || ''));
			if (isRtlContext) {
				tn.nodeValue = flipArrowsInRtlText(val);
			}
		}

		return wrap.innerHTML;
	}

	function parseMarkdown(src) {
		if (typeof window.rtlmdPreprocessMarkdown === 'function') {
			src = window.rtlmdPreprocessMarkdown(src);
		}
		var html = marked.parse(src);
		html = sanitizeMarkdownHtml(html);
		if (typeof window.rtlmdPostprocessMarkdownHtml === 'function') {
			html = window.rtlmdPostprocessMarkdownHtml(html, src);
		}
		html = enhanceRtlHtml(html);
		return html;
	}

	function confirmLeaveIfDiskDirty() {
		if (!isActiveDocDiskDirty()) return true;
		var msg = typeof window.rtlmdT === 'function'
			? window.rtlmdT('unsavedDiskLeave')
			: 'This file has unsaved changes on disk. Leave anyway?';
		return window.confirm(msg);
	}

	function storageGet(key, fallback) {
		try {
			var v = localStorage.getItem(key);
			return v !== null ? v : fallback;
		} catch (e) {
			return fallback;
		}
	}

	function storageSet(key, val) {
		try {
			localStorage.setItem(key, val);
			return true;
		} catch (e) {
			/* ponytail: quota exceeded or private-mode storage block — the caller MUST
			   check this return value. Silently swallowing this here (as before) made
			   writeDocs() believe a failed save had succeeded, risking silent data loss. */
			if (window.console && console.warn) {
				console.warn('[rtlmd] localStorage write failed for key "' + key + '":', e);
			}
			return false;
		}
	}

	function isDarkTheme(theme) {
		return !!DARK_THEMES[theme];
	}

	function resolveTheme(pref) {
		if (!pref || pref === 'system') {
			return window.matchMedia('(prefers-color-scheme: dark)').matches
				? 'karnoweb-dark'
				: 'karnoweb';
		}
		return pref;
	}

	function getThemePref() {
		return storageGet(THEME_KEY, 'system');
	}

	function applyPrismTheme(/* resolvedTheme */) {
		var link = document.getElementById('prism-theme');
		if (!link) return;
		// ponytail: code blocks always dark bg — one prism theme is enough
		link.href = PRISM_THEME_DARK;
	}

	function getMermaidTheme() {
		return isDarkTheme(resolveTheme(getThemePref())) ? 'dark' : 'default';
	}

/* ===== src: app/js/src/core/20-code-mermaid.js ===== */
/* ── 20-code-mermaid.js ──
   Code bidi enhancement, Prism highlight, mermaid render + zoom/toolbar + fullscreen. */
	/* Persian/Arabic runs; spaces only when next char is also Arabic (keeps Latin tokens out) */
	var BIDI_RUN_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF](?:[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u200c\u200d،؛؟:!.,…]|\s+(?=[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]))*/g;

	function enhanceCodeBidi(codeEl) {
		if (!codeEl || codeEl.nodeType !== 1) return;
		if (codeEl.querySelector(':scope > .token bdi.code-bidi, :scope > bdi.code-bidi, bdi.code-bidi')) {
			/* already wrapped for current highlight output */
			return;
		}
		/* Wrap full RTL comment bodies in a single <bdi class="code-bidi" dir="rtl"> per line
		   (keeping //, #, /* markers on the left in LTR) so mixed Persian+English comments stay in RTL order. */
		var comments = codeEl.querySelectorAll('.token.comment');
		for (var c = 0; c < comments.length; c++) {
			var cEl = comments[c];
			var cText = cEl.textContent || '';
			if (!RTL_CHAR_RE.test(cText) || cEl.children.length > 0) continue;
			var lines = cText.split('\n');
			var cFrag = document.createDocumentFragment();
			for (var l = 0; l < lines.length; l++) {
				if (l > 0) cFrag.appendChild(document.createTextNode('\n'));
				var line = lines[l];
				if (!RTL_CHAR_RE.test(line)) {
					cFrag.appendChild(document.createTextNode(line));
					continue;
				}
				var cm = line.match(/^(\s*(?:\/\/+|#+|\/\*+|\*+|<!--+|--+)\s*)([\s\S]*?)(\s*(?:\*\/|-->)\s*)?$/);
				var prefix = cm ? cm[1] : '';
				var body = cm ? cm[2] : line;
				var suffix = (cm && cm[3]) ? cm[3] : '';
				if (prefix) cFrag.appendChild(document.createTextNode(prefix));
				if (body) {
					var cBdi = document.createElement('bdi');
					cBdi.className = 'code-bidi';
					cBdi.setAttribute('dir', 'rtl');
					cBdi.textContent = flipArrowsInRtlText(body);
					cFrag.appendChild(cBdi);
				}
				if (suffix) cFrag.appendChild(document.createTextNode(suffix));
			}
			cEl.textContent = '';
			cEl.appendChild(cFrag);
		}

		var walker = document.createTreeWalker(codeEl, NodeFilter.SHOW_TEXT, null);
		var nodes = [];
		while (walker.nextNode()) nodes.push(walker.currentNode);
		for (var i = 0; i < nodes.length; i++) {
			var node = nodes[i];
			if (node.parentElement && node.parentElement.closest('bdi.code-bidi')) continue;
			var text = node.nodeValue;
			if (!text || text.search(/[\u0600-\u06FF]/) === -1) continue;
			BIDI_RUN_RE.lastIndex = 0;
			if (!BIDI_RUN_RE.test(text)) continue;
			BIDI_RUN_RE.lastIndex = 0;
			var frag = document.createDocumentFragment();
			var last = 0;
			var m;
			while ((m = BIDI_RUN_RE.exec(text))) {
				if (m.index > last) {
					frag.appendChild(document.createTextNode(text.slice(last, m.index)));
				}
				var bdi = document.createElement('bdi');
				bdi.className = 'code-bidi';
				bdi.setAttribute('dir', 'rtl');
				bdi.textContent = m[0];
				frag.appendChild(bdi);
				last = m.index + m[0].length;
			}
			if (last < text.length) {
				frag.appendChild(document.createTextNode(text.slice(last)));
			}
			node.parentNode.replaceChild(frag, node);
		}
	}

	function highlightCode() {
		if (typeof Prism === 'undefined') return;
		if (!Prism._rtlmdBidiHook && Prism.hooks) {
			Prism._rtlmdBidiHook = true;
			Prism.hooks.add('after-highlight', function (env) {
				if (env && env.element) enhanceCodeBidi(env.element);
			});
		}
		$('#output pre.code-block code').each(function () {
			try {
				Prism.highlightElement(this);
				/* ponytail: autoloader may skip after-highlight when lang already in DOM */
				enhanceCodeBidi(this);
			} catch (e) {
				/* ponytail: skip blocks whose language/plugin is missing */
			}
		});
	}

	/* Mermaid edge labels (-->|...|) do not support backslash-escaped pipes (\|);
	   authors write \| out of Markdown-table habit, causing Mermaid 11 parse errors. */
	function normalizeMermaidSource(src) {
		return String(src || '').replace(/\\\|/g, '#124;');
	}

	function isMermaidErrorSvg(svg) {
		if (!svg) return false;
		if (svg.getAttribute('aria-roledescription') === 'error') return true;
		return !!svg.querySelector('.error-icon, .error-text');
	}

	function enhanceMermaidBidi(svg) {
		if (!svg || isMermaidErrorSvg(svg)) return;
		var fos = svg.querySelectorAll('foreignObject');
		for (var i = 0; i < fos.length; i++) {
			var fo = fos[i];
			var text = fo.textContent || '';
			var hasRtl = RTL_CHAR_RE.test(text);
			var dir = hasRtl ? 'rtl' : 'ltr';
			var innerEls = fo.querySelectorAll('div, span, p');
			for (var j = 0; j < innerEls.length; j++) {
				var el = innerEls[j];
				var elHasRtl = RTL_CHAR_RE.test(el.textContent || '');
				var elDir = elHasRtl ? 'rtl' : (hasRtl ? 'rtl' : 'ltr');
				el.setAttribute('dir', elDir);
				el.style.direction = elDir;
				el.style.unicodeBidi = 'isolate';
			}
			var inlineTags = fo.querySelectorAll('strong, b, em, i, code, a');
			for (var k = 0; k < inlineTags.length; k++) {
				inlineTags[k].style.unicodeBidi = 'isolate';
			}
			if (hasRtl) {
				var walker = document.createTreeWalker(fo, NodeFilter.SHOW_TEXT, null);
				var tNodes = [];
				while (walker.nextNode()) tNodes.push(walker.currentNode);
				for (var n = 0; n < tNodes.length; n++) {
					tNodes[n].nodeValue = flipArrowsInRtlText(tNodes[n].nodeValue);
				}
			}
		}

		var svgTexts = svg.querySelectorAll('text');
		for (var t = 0; t < svgTexts.length; t++) {
			var tEl = svgTexts[t];
			if (tEl.closest('foreignObject')) continue;
			if (!RTL_CHAR_RE.test(tEl.textContent || '')) continue;
			tEl.setAttribute('direction', 'rtl');
			tEl.style.direction = 'rtl';
			tEl.style.unicodeBidi = 'isolate';
			var tw = document.createTreeWalker(tEl, NodeFilter.SHOW_TEXT, null);
			var sNodes = [];
			while (tw.nextNode()) sNodes.push(tw.currentNode);
			for (var m = 0; m < sNodes.length; m++) {
				sNodes[m].nodeValue = flipArrowsInRtlText(sNodes[m].nodeValue);
			}
		}
	}

	function renderMermaid() {
		if (typeof mermaid === 'undefined') return;
		var nodes = document.querySelectorAll('#output pre.mermaid');
		if (!nodes.length) return;
		try {
			mermaid.initialize({
				startOnLoad: false,
				theme: getMermaidTheme(),
				securityLevel: 'loose',
				fontFamily: typeof mermaidFontFamily === 'function' ? mermaidFontFamily() : 'Vazirmatn, Tahoma, sans-serif'
			});
			var list = Array.prototype.slice.call(nodes);
			var chain = Promise.resolve();
			list.forEach(function (pre) {
				var raw = pre.getAttribute('data-mermaid-raw') || pre.textContent || '';
				if (!pre.getAttribute('data-mermaid-raw')) {
					pre.setAttribute('data-mermaid-raw', raw);
				}
				var clean = normalizeMermaidSource(raw);
				pre.textContent = clean;
				var wrap = pre.closest('.mermaid-wrap');
				if (wrap && RTL_CHAR_RE.test(clean)) {
					wrap.setAttribute('data-mermaid-rtl', '1');
				}
				chain = chain.then(function () {
					return Promise.resolve(mermaid.run({ nodes: [pre] })).catch(function () {
						/* bad diagram syntax on this node — continue rendering remaining diagrams */
					});
				});
			});
			chain.then(function () {
				enhanceMermaidDiagrams();
				if (scrollSyncOn) refreshScrollMaps();
			});
		} catch (e) { /* ponytail: mermaid unavailable */ }
	}

	function normalizeMermaidSvgDimensions(svg) {
		var vb = svg.getAttribute('viewBox');
		if (!vb) return;
		var parts = vb.trim().split(/[\s,]+/);
		if (parts.length !== 4) return;
		var w = parseFloat(parts[2]);
		var h = parseFloat(parts[3]);
		if (w > 0 && h > 0) {
			svg.setAttribute('width', String(Math.ceil(w)));
			svg.setAttribute('height', String(Math.ceil(h)));
			svg.style.maxWidth = '100%';
			svg.style.height = 'auto';
		}
	}

	function enhanceMermaidDiagrams() {
		document.querySelectorAll('#output .mermaid-wrap').forEach(function (wrap) {
			if (wrap.dataset.mermaidEnhanced === '1') return;
			var svg = wrap.querySelector('svg');
			if (!svg || isMermaidErrorSvg(svg)) return;
			wrap.dataset.mermaidEnhanced = '1';
			enhanceMermaidBidi(svg);
			normalizeMermaidSvgDimensions(svg);

			var toolbar = document.createElement('div');
			toolbar.className = 'mermaid-toolbar';
			toolbar.setAttribute('role', 'toolbar');
			toolbar.setAttribute('aria-label', 'Diagram zoom');
			toolbar.innerHTML =
				'<button type="button" class="mermaid-zoom-btn" data-action="out" title="Zoom out" aria-label="Zoom out">−</button>' +
				'<button type="button" class="mermaid-zoom-btn mermaid-zoom-btn--label" data-action="reset" title="Reset zoom" aria-label="Reset zoom">100%</button>' +
				'<button type="button" class="mermaid-zoom-btn" data-action="in" title="Zoom in" aria-label="Zoom in">+</button>' +
				'<button type="button" class="mermaid-zoom-btn" data-action="fit" title="Fit width" aria-label="Fit width">Fit</button>' +
				'<button type="button" class="mermaid-zoom-btn" data-action="full" title="Lightbox view (click or double-click diagram)" aria-label="Open lightbox">⛶</button>';

			var viewport = document.createElement('div');
			viewport.className = 'mermaid-viewport';
			var stage = document.createElement('div');
			stage.className = 'mermaid-stage';

			var pre = wrap.querySelector('pre.mermaid') || svg;
			wrap.insertBefore(toolbar, pre);
			wrap.insertBefore(viewport, pre);
			stage.appendChild(pre);
			viewport.appendChild(stage);

			var scale = 1;
			var minScale = 0.2;
			var maxScale = 6;
			var pinchStart = 0;

			function labelBtn() {
				return toolbar.querySelector('[data-action="reset"]');
			}

			function applyScale(next, origin) {
				scale = Math.min(maxScale, Math.max(minScale, next));
				stage.style.transform = 'scale(' + scale + ')';
				var btn = labelBtn();
				if (btn) btn.textContent = Math.round(scale * 100) + '%';
				if (origin) stage.style.transformOrigin = origin;
			}

			function fitWidth() {
				var vw = Math.max(viewport.clientWidth - 8, 1);
				var rect = svg.getBoundingClientRect();
				var baseWidth = rect.width / scale;
				if (baseWidth > 0) applyScale(Math.min(1, vw / baseWidth), 'top center');
			}

			function openDiagramLightbox() {
				var cloneSvg = svg.cloneNode(true);
				var vb = cloneSvg.getAttribute('viewBox');
				if (vb) {
					var p = vb.trim().split(/[\s,]+/);
					if (p.length === 4 && parseFloat(p[2]) > 0 && parseFloat(p[3]) > 0) {
						cloneSvg.setAttribute('width', String(Math.ceil(parseFloat(p[2]))));
						cloneSvg.setAttribute('height', String(Math.ceil(parseFloat(p[3]))));
					}
				}
				cloneSvg.style.maxWidth = 'none';
				cloneSvg.style.width = '';
				cloneSvg.style.height = '';
				openMediaLightbox(cloneSvg, 'Diagram');
			}

			toolbar.addEventListener('click', function (e) {
				var btn = e.target.closest('[data-action]');
				if (!btn) return;
				e.stopPropagation();
				var action = btn.getAttribute('data-action');
				if (action === 'in') applyScale(scale * 1.2, 'top center');
				if (action === 'out') applyScale(scale / 1.2, 'top center');
				if (action === 'reset') applyScale(1, 'top center');
				if (action === 'fit') fitWidth();
				if (action === 'full') openDiagramLightbox();
			});

			viewport.addEventListener('wheel', function (e) {
				if (!e.ctrlKey && !e.metaKey) return;
				e.preventDefault();
				applyScale(scale * (e.deltaY < 0 ? 1.12 : 1 / 1.12), 'top center');
			}, { passive: false });

			viewport.addEventListener('touchstart', function (e) {
				if (e.touches.length === 2) pinchStart = pinchDistance(e.touches);
			}, { passive: true });

			viewport.addEventListener('touchmove', function (e) {
				if (e.touches.length !== 2 || !pinchStart) return;
				e.preventDefault();
				var dist = pinchDistance(e.touches);
				applyScale(scale * (dist / pinchStart), 'top center');
				pinchStart = dist;
			}, { passive: false });

			viewport.addEventListener('touchend', function () {
				pinchStart = 0;
			});

			viewport.addEventListener('click', function (e) {
				if (e.target.closest('.mermaid-toolbar, a, button')) return;
				openDiagramLightbox();
			});
			viewport.addEventListener('dblclick', function (e) {
				if (e.target.closest('.mermaid-toolbar')) return;
				e.stopPropagation();
				openDiagramLightbox();
			});
			viewport.setAttribute('title', 'Click to zoom in lightbox');
			viewport.style.cursor = 'zoom-in';

			if (window.matchMedia('(max-width: 768px)').matches) {
				requestAnimationFrame(fitWidth);
			}
		});
	}

	function enhancePreviewImages() {
		document.querySelectorAll('#output img').forEach(function (img) {
			if (img.dataset.lightboxReady === '1') return;
			img.dataset.lightboxReady = '1';
			img.classList.add('preview-zoomable-img');
			if (!img.getAttribute('title')) {
				img.setAttribute('title', 'Click to zoom in lightbox');
			}
			img.addEventListener('click', function (e) {
				if (e.target.closest('a')) return;
				e.preventDefault();
				e.stopPropagation();
				var clone = document.createElement('img');
				clone.src = img.currentSrc || img.src;
				clone.alt = img.alt || '';
				clone.draggable = false;
				openMediaLightbox(clone, img.alt || 'Image');
			});
		});
	}

	function pinchDistance(touches) {
		var dx = touches[0].clientX - touches[1].clientX;
		var dy = touches[0].clientY - touches[1].clientY;
		return Math.hypot(dx, dy);
	}

	function openMediaLightbox(mediaEl, captionText) {
		var existing = document.querySelector('.media-lightbox');
		if (existing) existing.remove();

		var overlay = document.createElement('div');
		overlay.className = 'media-lightbox mermaid-fullscreen';
		overlay.setAttribute('role', 'dialog');
		overlay.setAttribute('aria-modal', 'true');
		overlay.setAttribute('aria-label', captionText || 'Preview');

		var bar = document.createElement('div');
		bar.className = 'media-lightbox-bar';
		bar.innerHTML =
			'<span class="media-lightbox-title">' + escapeHtml(captionText || '') + '</span>' +
			'<div class="media-lightbox-controls" role="toolbar" aria-label="Zoom controls">' +
				'<button type="button" class="mermaid-zoom-btn" data-lb="out" title="Zoom out (−)" aria-label="Zoom out">−</button>' +
				'<button type="button" class="mermaid-zoom-btn mermaid-zoom-btn--label" data-lb="reset" title="Reset 100% (0)" aria-label="Reset zoom">100%</button>' +
				'<button type="button" class="mermaid-zoom-btn" data-lb="in" title="Zoom in (+)" aria-label="Zoom in">+</button>' +
				'<button type="button" class="mermaid-zoom-btn" data-lb="fit" title="Fit to screen" aria-label="Fit to screen">Fit</button>' +
				'<button type="button" class="mermaid-zoom-btn media-lightbox-close" data-lb="close" title="Close (Esc)" aria-label="Close">✕</button>' +
			'</div>';

		var canvas = document.createElement('div');
		canvas.className = 'media-lightbox-canvas';

		var stage = document.createElement('div');
		stage.className = 'media-lightbox-stage';
		stage.appendChild(mediaEl);
		canvas.appendChild(stage);

		overlay.appendChild(bar);
		overlay.appendChild(canvas);
		document.body.appendChild(overlay);
		document.body.classList.add('mermaid-fullscreen-open');

		var scale = 1;
		var tx = 0;
		var ty = 0;
		var minScale = 0.15;
		var maxScale = 8;
		var dragging = false;
		var dragStartX = 0;
		var dragStartY = 0;
		var startTx = 0;
		var startTy = 0;
		var pinchStart = 0;

		function renderTransform() {
			stage.style.transform = 'translate3d(' + Math.round(tx) + 'px,' + Math.round(ty) + 'px,0) scale(' + scale + ')';
			var lbl = bar.querySelector('[data-lb="reset"]');
			if (lbl) lbl.textContent = Math.round(scale * 100) + '%';
		}

		function zoomAt(nextScale, clientX, clientY) {
			nextScale = Math.min(maxScale, Math.max(minScale, nextScale));
			if (typeof clientX === 'number' && typeof clientY === 'number') {
				var rect = canvas.getBoundingClientRect();
				var cx = clientX - (rect.left + rect.width / 2);
				var cy = clientY - (rect.top + rect.height / 2);
				var ratio = nextScale / scale;
				tx = cx - (cx - tx) * ratio;
				ty = cy - (cy - ty) * ratio;
			}
			scale = nextScale;
			renderTransform();
		}

		function resetView() {
			scale = 1;
			tx = 0;
			ty = 0;
			renderTransform();
		}

		function fitToScreen() {
			scale = 1;
			tx = 0;
			ty = 0;
			stage.style.transform = 'scale(1)';
			var cRect = canvas.getBoundingClientRect();
			var mRect = mediaEl.getBoundingClientRect();
			var mw = mRect.width || 1;
			var mh = mRect.height || 1;
			var availW = Math.max(cRect.width - 48, 100);
			var availH = Math.max(cRect.height - 48, 100);
			scale = Math.min(maxScale, Math.max(minScale, Math.min(availW / mw, availH / mh, 2.2)));
			tx = 0;
			ty = 0;
			renderTransform();
		}

		bar.addEventListener('click', function (e) {
			var btn = e.target.closest('[data-lb]');
			if (!btn) return;
			var act = btn.getAttribute('data-lb');
			if (act === 'in') zoomAt(scale * 1.25);
			else if (act === 'out') zoomAt(scale / 1.25);
			else if (act === 'reset') resetView();
			else if (act === 'fit') fitToScreen();
			else if (act === 'close') close();
		});

		canvas.addEventListener('wheel', function (e) {
			e.preventDefault();
			var factor = e.deltaY < 0 ? 1.15 : (1 / 1.15);
			zoomAt(scale * factor, e.clientX, e.clientY);
		}, { passive: false });

		canvas.addEventListener('mousedown', function (e) {
			if (e.button !== 0) return;
			dragging = true;
			dragStartX = e.clientX;
			dragStartY = e.clientY;
			startTx = tx;
			startTy = ty;
			canvas.classList.add('is-dragging');
		});

		function onMouseMove(e) {
			if (!dragging) return;
			tx = startTx + (e.clientX - dragStartX);
			ty = startTy + (e.clientY - dragStartY);
			renderTransform();
		}

		function onMouseUp() {
			if (!dragging) return;
			dragging = false;
			canvas.classList.remove('is-dragging');
		}

		canvas.addEventListener('dblclick', function (e) {
			e.preventDefault();
			if (Math.abs(scale - 1) > 0.15) fitToScreen();
			else zoomAt(2, e.clientX, e.clientY);
		});

		canvas.addEventListener('touchstart', function (e) {
			if (e.touches.length === 2) {
				pinchStart = pinchDistance(e.touches);
			} else if (e.touches.length === 1) {
				dragging = true;
				dragStartX = e.touches[0].clientX;
				dragStartY = e.touches[0].clientY;
				startTx = tx;
				startTy = ty;
			}
		}, { passive: true });

		canvas.addEventListener('touchmove', function (e) {
			if (e.touches.length === 2 && pinchStart) {
				e.preventDefault();
				var dist = pinchDistance(e.touches);
				zoomAt(scale * (dist / pinchStart));
				pinchStart = dist;
			} else if (e.touches.length === 1 && dragging) {
				e.preventDefault();
				tx = startTx + (e.touches[0].clientX - dragStartX);
				ty = startTy + (e.touches[0].clientY - dragStartY);
				renderTransform();
			}
		}, { passive: false });

		canvas.addEventListener('touchend', function () {
			dragging = false;
			pinchStart = 0;
		});

		canvas.addEventListener('click', function (e) {
			if (e.target === canvas && Math.hypot(tx - startTx, ty - startTy) < 4) {
				close();
			}
		});

		function onKey(e) {
			if (e.key === 'Escape') close();
			else if (e.key === '+' || e.key === '=') zoomAt(scale * 1.25);
			else if (e.key === '-') zoomAt(scale / 1.25);
			else if (e.key === '0') resetView();
		}

		function close() {
			overlay.remove();
			document.body.classList.remove('mermaid-fullscreen-open');
			document.removeEventListener('keydown', onKey);
			window.removeEventListener('mousemove', onMouseMove);
			window.removeEventListener('mouseup', onMouseUp);
		}

		document.addEventListener('keydown', onKey);
		window.addEventListener('mousemove', onMouseMove);
		window.addEventListener('mouseup', onMouseUp);

		requestAnimationFrame(function () {
			if (mediaEl.tagName === 'IMG' && !mediaEl.complete) {
				mediaEl.addEventListener('load', fitToScreen, { once: true });
			} else {
				fitToScreen();
			}
		});
	}

/* ===== src: app/js/src/core/30-view-state.js ===== */
/* ── 30-view-state.js ──
   Theme, direction, font size, full-view, scroll-sync engine, sidebar, mobile view. */
	function applyTheme(pref) {
		var resolved = resolveTheme(pref);
		document.documentElement.setAttribute('data-theme', resolved);
		$('#palette-select').val(pref);
		$('#theme-toggle').prop('checked', !isDarkTheme(resolved));
		applyPrismTheme(resolved);
		storageSet(THEME_KEY, pref);
		renderPreview();
	}

	function initTheme() {
		applyTheme(getThemePref());

		window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
			if (getThemePref() === 'system') {
				applyTheme('system');
			}
		});
	}

	function applyDirection(dir, skipRender) {
		contentDir = dir;
		var rtl = dir === 'rtl';
		/* layout stays LTR so Editor | Preview panes do not swap */
		$('#editor').attr('dir', 'ltr');
		$('#textbox textarea').attr('dir', dir);
		$('#output').attr('dir', dir);
		$('#dir-toggle').prop('checked', rtl);
		var $dirLabel = $('#dir-toggle-label');
		if ($dirLabel.length) $dirLabel.text(rtl ? 'RTL' : 'LTR');
		$('#dir-toggle').closest('label')
			.attr('title', rtl ? t('dirToLtr') : t('dirToRtl'))
			.toggleClass('btn-active', rtl);
		storageSet(DIR_KEY, dir);
		if (!skipRender) {
			renderPreview();
		}
	}

	function initDirection() {
		applyDirection(storageGet(DIR_KEY, 'ltr'), true);
	}

	function applyFontSize(size) {
		size = normalizeFontSize(size);
		document.documentElement.setAttribute('data-font-size', size);
		$('#font-size-select').val(size);
		storageSet(FONT_KEY, size);
		/* line positions change with the text size */
		if (scrollSyncOn) {
			requestAnimationFrame(refreshScrollMaps);
		}
	}

	/* 5 steps; legacy values 'normal'/'large' (old toggle) map to md/lg. */
	function normalizeFontSize(size) {
		if (size === 'normal') return 'md';
		if (size === 'large') return 'lg';
		return FONT_SIZES.indexOf(size) !== -1 ? size : 'md';
	}

	function initFontSize() {
		applyFontSize(storageGet(FONT_KEY, 'md'));
	}

	function normalizeFontFamily(id) {
		return FONT_FAMILIES.indexOf(id) !== -1 ? id : 'vazirmatn';
	}

	function applyFontFamily(id, skipRender) {
		id = normalizeFontFamily(id);
		document.documentElement.setAttribute('data-font-family', id);
		var sel = document.getElementById('font-family-select');
		if (sel) sel.value = id;
		storageSet(FONT_FAMILY_KEY, id);
		if (!skipRender && typeof renderPreview === 'function') renderPreview();
	}

	function initFontFamily() {
		applyFontFamily(storageGet(FONT_FAMILY_KEY, 'vazirmatn'), true);
	}

	function mermaidFontFamily() {
		var id = normalizeFontFamily(document.documentElement.getAttribute('data-font-family') || 'vazirmatn');
		var map = {
			vazirmatn: 'Vazirmatn, Tahoma, sans-serif',
			iranyekan: 'IRANYekan, Vazirmatn, Tahoma, sans-serif',
			sahel: 'Sahel, Vazirmatn, Tahoma, sans-serif',
			shabnam: 'Shabnam, Vazirmatn, Tahoma, sans-serif',
			samim: 'Samim, Vazirmatn, Tahoma, sans-serif',
			estedad: 'Estedad, Vazirmatn, Tahoma, sans-serif',
			'estedad-fd': '"Estedad FD", Estedad, Vazirmatn, Tahoma, sans-serif',
			parastoo: 'Parastoo, Vazirmatn, Tahoma, sans-serif',
			tanha: 'Tanha, Vazirmatn, Tahoma, sans-serif',
			nahid: 'Nahid, Vazirmatn, Tahoma, sans-serif',
			gandom: 'Gandom, Vazirmatn, Tahoma, sans-serif',
			mikhak: 'Mikhak, Vazirmatn, Tahoma, sans-serif',
			'mikhak-fd': '"Mikhak FD", Mikhak, Vazirmatn, Tahoma, sans-serif',
			nika: 'Nika, Vazirmatn, Tahoma, sans-serif',
			arad: 'Arad, Vazirmatn, Tahoma, sans-serif',
			behdad: 'Behdad, Vazirmatn, Tahoma, sans-serif',
			ganjname: 'GanjNamehSans, Vazirmatn, Tahoma, sans-serif',
			shahab: 'Shahab, Vazirmatn, Tahoma, sans-serif',
			tahoma: 'Tahoma, Segoe UI, sans-serif',
			system: 'system-ui, Segoe UI, sans-serif'
		};
		return map[id] || map.vazirmatn;
	}

	function setFullview(on) {
		$('body').toggleClass('fullview', on);
		$('#fullview-toggle').prop('checked', on);
		$('#fullview-toggle').closest('label')
			.attr('title', on ? 'Exit full preview' : 'Full preview')
			.toggleClass('btn-active', on);
		if (on && isMobile()) {
			setMobileView('preview');
		}
		storageSet(FULLVIEW_KEY, on ? '1' : '0');
		if (typeof window.rtlmdOnFullviewChange === 'function') {
			window.rtlmdOnFullviewChange(on);
		}
	}

	function isFullview() {
		return $('body').hasClass('fullview');
	}

	function initFullview() {
		setFullview(storageGet(FULLVIEW_KEY, '0') === '1');
	}

	var scrollSyncOn = false;
	var syncingScroll = false;
	var scrollMapReady = false;
	var editorLineYs = null; /* 1-based: Y at start of each source line; [lines+1]=end */
	var $scrollMirror = null;

	function lineAtIndex(src, index) {
		var n = 1;
		var end = Math.min(index, src.length);
		for (var i = 0; i < end; i++) {
			if (src.charCodeAt(i) === 10) n++;
		}
		return n;
	}

	/* Top-level marked tokens → #output children (skip space). */
	function sourceBlockRanges(src) {
		var tokens = marked.lexer(src || '');
		var ranges = [];
		var offset = 0;
		for (var i = 0; i < tokens.length; i++) {
			var raw = tokens[i].raw || '';
			if (tokens[i].type !== 'space') {
				var start = lineAtIndex(src, offset);
				var last = offset + raw.length;
				while (last > offset && src.charCodeAt(last - 1) === 10) last--;
				ranges.push({ start: start, end: lineAtIndex(src, Math.max(offset, last - 1)) });
			}
			offset += raw.length;
		}
		return ranges;
	}

	function annotatePreviewBlocks(src) {
		var out = document.getElementById('output');
		if (!out) return false;
		var ranges = sourceBlockRanges(src);
		var kids = out.children;
		var n = Math.min(kids.length, ranges.length);
		for (var i = 0; i < kids.length; i++) {
			kids[i].removeAttribute('data-line-start');
			kids[i].removeAttribute('data-line-end');
		}
		if (!n || kids.length !== ranges.length) {
			scrollMapReady = false;
			return false;
		}
		for (var j = 0; j < n; j++) {
			kids[j].setAttribute('data-line-start', String(ranges[j].start));
			kids[j].setAttribute('data-line-end', String(ranges[j].end));
		}
		return true;
	}

	function ensureScrollMirror() {
		if ($scrollMirror && $scrollMirror.length) return $scrollMirror[0];
		var el = document.createElement('div');
		el.id = 'scroll-sync-mirror';
		el.setAttribute('aria-hidden', 'true');
		document.body.appendChild(el);
		$scrollMirror = $(el);
		return el;
	}

	function rebuildEditorLineYs() {
		if (!$editor || !$editor.length) {
			editorLineYs = null;
			return;
		}
		var ta = $editor[0];
		var src = ta.value;
		var lines = src.split('\n');
		var mirror = ensureScrollMirror();
		var cs = window.getComputedStyle(ta);
		var padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
		mirror.style.width = Math.max(0, ta.clientWidth - padX) + 'px';
		mirror.style.fontFamily = cs.fontFamily;
		mirror.style.fontSize = cs.fontSize;
		mirror.style.fontWeight = cs.fontWeight;
		mirror.style.fontStyle = cs.fontStyle;
		mirror.style.lineHeight = cs.lineHeight;
		mirror.style.letterSpacing = cs.letterSpacing;
		mirror.style.wordSpacing = cs.wordSpacing;
		mirror.style.tabSize = cs.tabSize;
		mirror.style.whiteSpace = 'pre-wrap';
		mirror.style.overflowWrap = 'break-word';
		mirror.style.wordBreak = cs.wordBreak;
		mirror.style.boxSizing = 'content-box';

		var html = '';
		for (var i = 0; i < lines.length; i++) {
			html += '<div>' + (lines[i] ? escapeHtml(lines[i]) : '&nbsp;') + '</div>';
		}
		mirror.innerHTML = html;
		var ys = [0];
		var nodes = mirror.children;
		for (var k = 0; k < nodes.length; k++) {
			ys.push(nodes[k].offsetTop);
		}
		ys.push(mirror.scrollHeight);
		editorLineYs = ys;
	}

	function lineFracFromEditorScroll(scrollTop) {
		var ys = editorLineYs;
		if (!ys || ys.length < 3) return 1;
		var y = Math.max(0, scrollTop);
		var lo = 1;
		var hi = ys.length - 2;
		while (lo < hi) {
			var mid = (lo + hi + 1) >> 1;
			if (ys[mid] <= y) lo = mid;
			else hi = mid - 1;
		}
		var y0 = ys[lo];
		var y1 = ys[lo + 1];
		var span = Math.max(1, y1 - y0);
		return lo + Math.min(1, Math.max(0, (y - y0) / span));
	}

	function scrollEditorToLineFrac(lineFrac) {
		if (!$editor || !$editor.length || !editorLineYs) return;
		var ys = editorLineYs;
		var maxLine = ys.length - 2;
		var line = Math.min(maxLine, Math.max(1, lineFrac));
		var i = Math.min(maxLine, Math.floor(line));
		var f = line - i;
		var y0 = ys[i];
		var y1 = ys[Math.min(ys.length - 1, i + 1)];
		setSyncedScrollTop($editor[0], y0 + f * (y1 - y0));
	}

	function blockOffsetTop(block, container) {
		var cr = container.getBoundingClientRect();
		var br = block.getBoundingClientRect();
		return br.top - cr.top + container.scrollTop;
	}

	function findBlockForLine(out, line) {
		var kids = out.children;
		var fallback = null;
		for (var i = 0; i < kids.length; i++) {
			var s = parseInt(kids[i].getAttribute('data-line-start'), 10);
			var e = parseInt(kids[i].getAttribute('data-line-end'), 10);
			if (!s) continue;
			fallback = kids[i];
			if (line <= e) return kids[i];
		}
		return fallback;
	}

	function findBlockAtScroll(out, scrollTop) {
		var kids = out.children;
		var y = Math.max(0, scrollTop);
		var last = null;
		for (var i = 0; i < kids.length; i++) {
			var top = blockOffsetTop(kids[i], out);
			if (top + kids[i].offsetHeight > y) return kids[i];
			last = kids[i];
		}
		return last;
	}

	function scrollMax(el) {
		return Math.max(0, el.scrollHeight - el.clientHeight);
	}

	/* Echo guard: a programmatic scrollTop write fires an async 'scroll' event on the
	   TARGET pane. Without recognising it, that event syncs back to the source (two
	   non-inverse mappings) and the panes ping-pong = visible jitter. We remember
	   what we wrote and swallow the matching event. */
	var scrollEcho = null;

	function setSyncedScrollTop(el, y) {
		y = Math.round(Math.max(0, Math.min(y, scrollMax(el))));
		if (Math.abs(el.scrollTop - y) < 1) return;
		scrollEcho = { el: el, top: y, at: Date.now() };
		el.scrollTop = y;
	}

	function isScrollEcho(el) {
		var e = scrollEcho;
		if (!e || e.el !== el) return false;
		scrollEcho = null;
		return Date.now() - e.at < 250 && Math.abs(el.scrollTop - e.top) <= 2;
	}

	function syncScrollProportion(source, target) {
		var sMax = scrollMax(source);
		var tMax = scrollMax(target);
		setSyncedScrollTop(target, sMax <= 0 || tMax <= 0 ? 0 : (source.scrollTop / sMax) * tMax);
	}

	function syncEditorToPreview() {
		var ta = $editor && $editor[0];
		var out = document.getElementById('output');
		if (!ta || !out) return;
		if (!scrollMapReady) {
			syncScrollProportion(ta, out);
			return;
		}
		var line = lineFracFromEditorScroll(ta.scrollTop);
		var block = findBlockForLine(out, line);
		if (!block) return;
		var s = parseInt(block.getAttribute('data-line-start'), 10) || 1;
		var e = parseInt(block.getAttribute('data-line-end'), 10) || s;
		var span = Math.max(1, e - s + 1);
		var progress = Math.min(1, Math.max(0, (line - s) / span));
		var top = blockOffsetTop(block, out);
		setSyncedScrollTop(out, top + progress * block.offsetHeight);
	}

	function syncPreviewToEditor() {
		var ta = $editor && $editor[0];
		var out = document.getElementById('output');
		if (!ta || !out) return;
		if (!scrollMapReady) {
			syncScrollProportion(out, ta);
			return;
		}
		var block = findBlockAtScroll(out, out.scrollTop);
		if (!block) return;
		var s = parseInt(block.getAttribute('data-line-start'), 10) || 1;
		var e = parseInt(block.getAttribute('data-line-end'), 10) || s;
		var top = blockOffsetTop(block, out);
		var h = Math.max(1, block.offsetHeight);
		var progress = Math.min(1, Math.max(0, (out.scrollTop - top) / h));
		scrollEditorToLineFrac(s + progress * (e - s + 1));
	}

	function refreshScrollMaps() {
		if (!scrollSyncOn || !$editor || !$editor.length) {
			scrollMapReady = false;
			editorLineYs = null;
			return;
		}
		var src = $editor.val();
		var okAnnotate = annotatePreviewBlocks(src);
		rebuildEditorLineYs();
		scrollMapReady = okAnnotate && !!editorLineYs;
	}

	function onScrollSyncScroll(fromEditor) {
		if (!scrollSyncOn) return;
		var src = fromEditor ? ($editor && $editor[0]) : document.getElementById('output');
		if (!src || isScrollEcho(src)) return;
		if (fromEditor) syncEditorToPreview();
		else syncPreviewToEditor();
	}

	function setScrollSync(on) {
		scrollSyncOn = !!on;
		$('#scroll-sync-toggle').prop('checked', scrollSyncOn);
		storageSet(SCROLL_SYNC_KEY, scrollSyncOn ? '1' : '0');
		if (scrollSyncOn) {
			refreshScrollMaps();
		} else {
			scrollMapReady = false;
			editorLineYs = null;
			if ($scrollMirror) $scrollMirror.empty();
		}
	}

	function initScrollSync() {
		setScrollSync(storageGet(SCROLL_SYNC_KEY, '0') === '1');
	}

	function isMobile() {
		return window.matchMedia(MOBILE_MQ).matches;
	}

	function setSidebarOpen(on) {
		document.documentElement.classList.toggle('sidebar-collapsed', !on);
		$('#sidebar-toggle').attr('aria-expanded', on ? 'true' : 'false');
		$('#sidebar-backdrop').prop('hidden', !(on && isMobile()));
		if (!isMobile()) {
			storageSet(SIDEBAR_KEY, on ? '1' : '0');
		}
	}

	function initSidebar() {
		var open = isMobile() ? false : storageGet(SIDEBAR_KEY, '1') !== '0';
		setSidebarOpen(open);
	}

	function setMobileView(view) {
		var preview = view === 'preview';
		$('body').toggleClass('mobile-view-preview', preview);
		$('body').toggleClass('mobile-view-editor', !preview);
		$('.mobile-view-btn').each(function () {
			var active = $(this).data('view') === view;
			$(this).toggleClass('is-active', active).attr('aria-selected', active ? 'true' : 'false');
		});
	}

	function initMobileView() {
		setMobileView('editor');
		$('.mobile-view-toggle').on('click', '.mobile-view-btn', function () {
			setMobileView($(this).data('view'));
		});
		window.matchMedia(MOBILE_MQ).addEventListener('change', function (e) {
			if (e.matches) {
				setSidebarOpen(false);
				setMobileView('editor');
			} else {
				$('body').removeClass('mobile-view-preview mobile-view-editor');
				setSidebarOpen(storageGet(SIDEBAR_KEY, '1') !== '0');
			}
		});
	}

	/* ── Document history (localStorage) ───────────────── */

/* ===== src: app/js/src/core/40-docs.js ===== */
/* ── 40-docs.js ──
   Document history store, File System Access handles, open/save to disk, list UI, bootstrap. */
	var docsState = { items: [], activeId: null };
	var docsGroups = [];
	var activeGroupId = '';
	var docFolders = [];
	var activeFolderId = '';
	var folderDirHandles = {};
	var folderTrees = {};
	var folderScanSerial = 0;
	var folderRescanTimer = null;
	var MD_FILE_RE = /\.(md|markdown|mdown|mkd|mkdn)$/i;

	function normalizeSourcePath(sourcePath) {
		if (!sourcePath) return '';
		return String(sourcePath).replace(/\\/g, '/').toLowerCase();
	}

	function findDocBySourcePath(sourcePath) {
		var wanted = normalizeSourcePath(sourcePath);
		if (!wanted) return null;
		for (var i = 0; i < docsState.items.length; i++) {
			var doc = docsState.items[i];
			if (doc.sourcePath && normalizeSourcePath(doc.sourcePath) === wanted) {
				return doc;
			}
		}
		return null;
	}

	function isBlankStarterDoc(doc) {
		if (!doc || doc.sourcePath || fileHandlesByDocId[doc.id]) return false;
		var content = String(doc.content || '').trim();
		if (!content) return true;
		if (content === '# Markdown Tools\n\nStart writing…') return true;
		return doc.title === UNTITLED && content.length < 48;
	}

	/* Persist File System Access handles in IndexedDB (survives reload — unlike localStorage,
	   which cannot JSON-serialize a FileSystemFileHandle) so "Save" reuses the *same* file
	   instead of falling back to a Save-As picker that may land in the wrong folder. */
	var HANDLE_DB_NAME = 'rtlmd-handles';
	var HANDLE_DB_STORE = 'handles';
	var handleDbPromise = null;

	function openHandleDb() {
		if (!('indexedDB' in window)) return Promise.resolve(null);
		if (handleDbPromise) return handleDbPromise;
		handleDbPromise = new Promise(function (resolve) {
			try {
				var req = indexedDB.open(HANDLE_DB_NAME, 1);
				req.onupgradeneeded = function () {
					if (!req.result.objectStoreNames.contains(HANDLE_DB_STORE)) {
						req.result.createObjectStore(HANDLE_DB_STORE);
					}
				};
				req.onsuccess = function () { resolve(req.result); };
				req.onerror = function () { resolve(null); };
			} catch (e) {
				resolve(null);
			}
		});
		return handleDbPromise;
	}

	function storeFileHandleRecord(docId, handle) {
		return openHandleDb().then(function (db) {
			if (!db) return;
			try {
				var tx = db.transaction(HANDLE_DB_STORE, 'readwrite');
				tx.objectStore(HANDLE_DB_STORE).put(handle, docId);
			} catch (e) { /* ponytail: handle not structured-clonable in this browser */ }
		});
	}

	function loadFileHandleRecord(docId) {
		return openHandleDb().then(function (db) {
			if (!db) return null;
			return new Promise(function (resolve) {
				try {
					var tx = db.transaction(HANDLE_DB_STORE, 'readonly');
					var req = tx.objectStore(HANDLE_DB_STORE).get(docId);
					req.onsuccess = function () { resolve(req.result || null); };
					req.onerror = function () { resolve(null); };
				} catch (e) {
					resolve(null);
				}
			});
		});
	}

	function deleteFileHandleRecord(docId) {
		return openHandleDb().then(function (db) {
			if (!db) return;
			try {
				var tx = db.transaction(HANDLE_DB_STORE, 'readwrite');
				tx.objectStore(HANDLE_DB_STORE).delete(docId);
			} catch (e) { /* ignore */ }
		});
	}

	function attachFileHandle(doc, handle) {
		if (!doc || !handle) return;
		fileHandlesByDocId[doc.id] = handle;
		storeFileHandleRecord(doc.id, handle);
	}

	function getFileHandle(doc) {
		if (!doc) return null;
		return fileHandlesByDocId[doc.id] || null;
	}

	/* showOpenFilePicker/showSaveFilePicker (and, in practice, requestPermission too) throw
	   "Must be handling a user gesture" unless called near-synchronously inside the
	   click/keydown handler. Any IndexedDB round-trip in between breaks that, so handle
	   restoration must happen *ahead of time* (in the background, on doc load) — never
	   inside saveActiveDocToDisk() itself. queryPermission (unlike requestPermission) never
	   needs a gesture, so it's safe to call here. */
	function prefetchFileHandle(doc) {
		if (!doc || !doc.sourcePath || fileHandlesByDocId[doc.id]) return;
		loadFileHandleRecord(doc.id).then(function (handle) {
			if (!handle || fileHandlesByDocId[doc.id]) return;
			if (typeof handle.queryPermission !== 'function') {
				fileHandlesByDocId[doc.id] = handle;
				return;
			}
			return handle.queryPermission({ mode: 'readwrite' }).then(function (state) {
				if (state === 'granted') fileHandlesByDocId[doc.id] = handle;
				/* else: leave unset — Save falls back to a fresh Save-As picker,
				   still triggered directly from the click/keydown gesture. */
			});
		}).catch(function () { /* ignore — fall back to Save-As at save time */ });
	}

	function canWriteDocToDisk(doc) {
		if (!doc) return false;
		if (getFileHandle(doc)) return true;
		if (!doc.sourcePath) return false;
		if (window.rtlmdDesktop && typeof window.rtlmdDesktop.saveFile === 'function') return true;
		if (supportsSaveFilePicker()) return true;
		return false;
	}

	function supportsOpenFilePicker() {
		return typeof window.showOpenFilePicker === 'function';
	}

	function supportsSaveFilePicker() {
		return typeof window.showSaveFilePicker === 'function';
	}

	function findFolderDoc(folderId, sourcePath) {
		var wanted = normalizeSourcePath(sourcePath);
		if (!folderId || !wanted) return null;
		for (var i = 0; i < docsState.items.length; i++) {
			var doc = docsState.items[i];
			if (doc.folderId === folderId && doc.sourcePath && normalizeSourcePath(doc.sourcePath) === wanted) {
				return doc;
			}
		}
		return null;
	}

	function applyFolderIdentity(doc, payload) {
		if (!doc || !payload || !payload.folderId) return;
		doc.folderId = payload.folderId;
		if (payload.path) doc.sourcePath = payload.path;
	}

	function openExternalMarkdownFile(payload) {
		if (!payload || typeof payload.content !== 'string') return;

		var existing = payload.folderId
			? findFolderDoc(payload.folderId, payload.path)
			: findDocBySourcePath(payload.path);
		if (existing) {
			persistActiveFromEditor({ silentList: true });
			if (existing.pinned) {
				applyFolderIdentity(existing, payload);
				loadDocIntoEditor(existing);
				if (payload.handle) attachFileHandle(existing, payload.handle);
				return;
			}
			applyFolderIdentity(existing, payload);
			existing.content = payload.content;
			markDocSavedToDisk(existing, payload.content);
			existing.updatedAt = Date.now();
			if (payload.handle) attachFileHandle(existing, payload.handle);
			writeDocs(docsState.items);
			loadDocIntoEditor(existing);
			return;
		}

		persistActiveFromEditor({ silentList: true });

		if (docsState.items.length === 1 && isBlankStarterDoc(docsState.items[0])) {
			var starter = docsState.items[0];
			if (starter.pinned) {
				createDoc(payload.content, payload.name || titleFromContent(payload.content), {
					sourcePath: payload.path,
					titleLocked: true,
					fileHandle: payload.handle,
					folderId: payload.folderId || null
				});
				return;
			}
			applyFolderIdentity(starter, payload);
			starter.content = payload.content;
			starter.title = payload.name || titleFromContent(payload.content) || UNTITLED;
			starter.titleLocked = true;
			starter.sourcePath = payload.path;
			markDocSavedToDisk(starter, payload.content);
			starter.updatedAt = Date.now();
			if (payload.handle) attachFileHandle(starter, payload.handle);
			writeDocs(docsState.items);
			loadDocIntoEditor(starter);
			return;
		}

		createDoc(payload.content, payload.name || titleFromContent(payload.content), {
			sourcePath: payload.path,
			titleLocked: true,
			fileHandle: payload.handle,
			folderId: payload.folderId || null
		});
	}

	function readBrowserFileAsPayload(file, handle) {
		return file.text().then(function (content) {
			var base = String(file.name || 'document').replace(/\.(md|markdown|mdown|mkd|mkdn)$/i, '');
			return {
				path: handle && handle.name ? handle.name : (file.name || base),
				name: base,
				content: content,
				handle: handle || null
			};
		});
	}

	function openMarkdownFromDisk() {
		if (window.rtlmdDesktop && typeof window.rtlmdDesktop.openFileDialog === 'function') {
			return window.rtlmdDesktop.openFileDialog().then(function (payloads) {
				if (!payloads || !payloads.length) return;
				payloads.forEach(function (payload) {
					openExternalMarkdownFile(payload);
				});
			}).catch(function (err) {
				window.alert('Could not open file:\n' + (err && err.message ? err.message : String(err)));
			});
		}

		if (supportsOpenFilePicker()) {
			return window.showOpenFilePicker({
				multiple: true,
				types: MD_OPEN_TYPES,
				excludeAcceptAllOption: false
			}).then(function (handles) {
				return Promise.all(handles.map(function (handle) {
					return handle.getFile().then(function (file) {
						return readBrowserFileAsPayload(file, handle);
					});
				}));
			}).then(function (payloads) {
				payloads.forEach(function (payload) {
					openExternalMarkdownFile(payload);
				});
			}).catch(function (err) {
				if (err && (err.name === 'AbortError' || err.name === 'NotAllowedError')) return;
				window.alert('Could not open file:\n' + (err && err.message ? err.message : String(err)));
			});
		}

		var input = document.getElementById('doc-file-input');
		if (input) {
			input.value = '';
			input.click();
		}
		return Promise.resolve();
	}

	function onDocFileInputChange(e) {
		var input = e.target;
		var files = input && input.files ? Array.prototype.slice.call(input.files, 0) : [];
		if (!files.length) return;
		Promise.all(files.map(function (file) {
			return readBrowserFileAsPayload(file, null);
		})).then(function (payloads) {
			payloads.forEach(function (payload) {
				/* Legacy file input cannot write back — open as editable history docs. */
				openExternalMarkdownFile({
					path: null,
					name: payload.name,
					content: payload.content,
					handle: null
				});
			});
		}).catch(function (err) {
			window.alert('Could not open file:\n' + (err && err.message ? err.message : String(err)));
		}).then(function () {
			input.value = '';
		});
	}

	function writeViaFileHandle(handle, content) {
		return handle.createWritable().then(function (writable) {
			return writable.write(content).then(function () {
				return writable.close();
			});
		});
	}

	function pickSaveHandleForDoc(doc) {
		if (!supportsSaveFilePicker()) return Promise.resolve(null);
		var suggested = doc.sourcePath || (slugifyFilename(doc.title || UNTITLED) + '.md');
		if (!/\.(md|markdown|mdown|mkd|mkdn)$/i.test(suggested)) {
			suggested += '.md';
		}
		return window.showSaveFilePicker({
			suggestedName: suggested.replace(/^.*[\\/]/, ''),
			types: MD_OPEN_TYPES
		}).then(function (handle) {
			attachFileHandle(doc, handle);
			doc.sourcePath = handle.name || suggested;
			doc.titleLocked = true;
			return handle;
		}).catch(function (err) {
			if (err && (err.name === 'AbortError' || err.name === 'NotAllowedError')) return null;
			throw err;
		});
	}

	function flushPendingExternalFiles() {
		while (pendingExternalFiles.length) {
			openExternalMarkdownFile(pendingExternalFiles.shift());
		}
	}

	function initDesktopBridge() {
		if (!window.rtlmdDesktop || typeof window.rtlmdDesktop.onOpenFile !== 'function') return;
		window.rtlmdDesktop.onOpenFile(function (payload) {
			pendingExternalFiles.push(payload);
			if (docsState.items.length) {
				flushPendingExternalFiles();
			}
		});
	}

	function uid() {
		return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
	}

	function titleFromContent(md) {
		var text = String(md || '');
		var heading = text.match(/^\s{0,3}#{1,6}\s+(.+?)\s*$/m);
		if (heading) {
			var h = heading[1].replace(/[*_`~#\[\]]/g, '').trim();
			if (h) return h.slice(0, 80);
		}
		var lines = text.trim().split(/\r?\n/);
		var first = '';
		for (var i = 0; i < lines.length; i++) {
			if (lines[i].trim()) {
				first = lines[i];
				break;
			}
		}
		if (!first) return UNTITLED;
		return first.replace(/^#+\s*/, '').trim().slice(0, 80) || UNTITLED;
	}

	function slugifyFilename(title) {
		var s = String(title || UNTITLED)
			.replace(/[\\/:*?"<>|]+/g, '-')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')
			.replace(/^-|-$/g, '');
		return (s || 'markdown-tools').slice(0, 60);
	}

	function readDocsRaw() {
		try {
			var raw = storageGet(DOCS_KEY, null);
			if (!raw) return null;
			var parsed = JSON.parse(raw);
			return Array.isArray(parsed) ? parsed : null;
		} catch (e) {
			return null;
		}
	}

	function writeDocs(items) {
		docsState.items = items;
		var serialized;
		try {
			serialized = JSON.stringify(items);
		} catch (e) {
			window.alert('Could not save history (document data could not be serialized).');
			return false;
		}
		/* P0 fix: storageSet() used to swallow quota/private-mode errors internally, and
		   this function never actually checked for failure — it just returned true
		   unconditionally, so a full-storage save looked "successful" while nothing was
		   actually persisted. The in-memory edit is still safe in docsState.items above,
		   but the caller must know a reload/close will lose it. */
		var saved = storageSet(DOCS_KEY, serialized);
		if (!saved) {
			var msg = typeof window.rtlmdT === 'function'
				? window.rtlmdT('storageFullWarning')
				: 'Browser storage is full — this change was NOT saved. Delete old documents/large pasted images, or export a backup, then try again.';
			window.alert(msg);
			return false;
		}
		return true;
	}

	function sortDocs(items) {
		/* ponytail: pinned first, then stable creation order */
		return items.slice().sort(function (a, b) {
			var pin = (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
			if (pin) return pin;
			return (b.createdAt || 0) - (a.createdAt || 0);
		});
	}

	function groupLabel(key) {
		return typeof window.rtlmdT === 'function' ? window.rtlmdT(key) : key;
	}

	function normalizeGroupList(list) {
		if (!Array.isArray(list)) return [];
		var out = [];
		var seen = {};
		list.forEach(function (g) {
			if (!g || !g.id || seen[g.id]) return;
			var name = String(g.name || '').trim().slice(0, 40);
			if (!name) return;
			seen[g.id] = 1;
			out.push({ id: String(g.id), name: name });
		});
		return out;
	}

	function readGroups() {
		try {
			docsGroups = normalizeGroupList(JSON.parse(storageGet(GROUPS_KEY, '[]') || '[]'));
		} catch (e) {
			docsGroups = [];
		}
		activeGroupId = storageGet(ACTIVE_GROUP_KEY, '') || '';
		if (activeGroupId && !docsGroups.some(function (g) { return g.id === activeGroupId; })) {
			activeGroupId = '';
		}
	}

	function writeGroups() {
		storageSet(GROUPS_KEY, JSON.stringify(docsGroups));
		storageSet(ACTIVE_GROUP_KEY, activeGroupId || '');
	}

	function setActiveGroup(id) {
		activeGroupId = id || '';
		activeFolderId = '';
		writeGroups();
		writeFolders();
		renderDocList();
	}

	function addGroup() {
		var name = window.prompt(groupLabel('groupNamePrompt'), '');
		if (name === null) return;
		name = String(name).trim().slice(0, 40);
		if (!name) return;
		docsGroups.push({ id: uid(), name: name });
		activeGroupId = docsGroups[docsGroups.length - 1].id;
		writeGroups();
		renderDocList();
	}

	function renameGroup(id) {
		var g = null;
		for (var i = 0; i < docsGroups.length; i++) {
			if (docsGroups[i].id === id) g = docsGroups[i];
		}
		if (!g) return;
		var name = window.prompt(groupLabel('groupNamePrompt'), g.name);
		if (name === null) return;
		name = String(name).trim().slice(0, 40);
		if (!name) return;
		g.name = name;
		writeGroups();
		renderGroupTabs();
	}

	function deleteGroup(id) {
		var g = null;
		for (var i = 0; i < docsGroups.length; i++) {
			if (docsGroups[i].id === id) g = docsGroups[i];
		}
		if (!g) return;
		if (!window.confirm(groupLabel('deleteGroupConfirm').replace('{name}', g.name))) return;
		docsGroups = docsGroups.filter(function (x) { return x.id !== id; });
		docsState.items.forEach(function (d) {
			if (d.groupId === id) d.groupId = null;
		});
		if (activeGroupId === id) activeGroupId = '';
		writeGroups();
		writeDocs(docsState.items);
		renderDocList();
	}

	function assignDocGroup(id) {
		var doc = findDoc(id);
		if (!doc) return;
		if (!docsGroups.length) {
			window.alert(groupLabel('noGroups'));
			return;
		}
		var lines = ['0. ' + groupLabel('noGroup')];
		var current = 0;
		docsGroups.forEach(function (g, i) {
			lines.push((i + 1) + '. ' + g.name);
			if (g.id === doc.groupId) current = i + 1;
		});
		var pick = window.prompt(groupLabel('assignGroupPrompt') + '\n\n' + lines.join('\n'), String(current));
		if (pick === null) return;
		var n = parseInt(pick, 10);
		if (isNaN(n) || n < 0 || n > docsGroups.length) return;
		doc.groupId = n === 0 ? null : docsGroups[n - 1].id;
		writeDocs(docsState.items);
		renderDocList();
	}

	function renderGroupTabs() {
		var host = document.getElementById('doc-groups');
		if (!host) return;
		host.innerHTML = '';
		function addTab(id, name, canDelete, kind) {
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'doc-group-tab';
			var on = kind === 'folder'
				? id === activeFolderId
				: (!activeFolderId && ((!id && !activeGroupId) || id === activeGroupId));
			if (on) btn.classList.add('is-active');
			btn.setAttribute('data-id', id);
			btn.setAttribute('data-kind', kind || 'group');
			btn.setAttribute('role', 'tab');
			btn.setAttribute('aria-selected', on ? 'true' : 'false');
			btn.title = name;
			var label = document.createElement('span');
			label.className = 'doc-group-name';
			label.textContent = name;
			btn.appendChild(label);
			if (canDelete && on) {
				var del = document.createElement('span');
				del.className = 'doc-group-del';
				del.setAttribute('aria-label', groupLabel(kind === 'folder' ? 'closeFolder' : 'deleteGroup'));
				del.title = groupLabel(kind === 'folder' ? 'closeFolder' : 'deleteGroup');
				del.textContent = '×';
				btn.appendChild(del);
			}
			host.appendChild(btn);
		}
		addTab('', groupLabel('allGroups'), false, 'group');
		docsGroups.forEach(function (g) { addTab(g.id, g.name, true, 'group'); });
		docFolders.forEach(function (f) { addTab(f.id, f.name, true, 'folder'); });
		var add = document.createElement('button');
		add.type = 'button';
		add.className = 'doc-group-add';
		add.title = groupLabel('addGroup');
		add.setAttribute('aria-label', groupLabel('addGroup'));
		add.textContent = '+';
		host.appendChild(add);
	}

	function normalizeFolderList(list) {
		if (!Array.isArray(list)) return [];
		var out = [];
		var seen = {};
		list.forEach(function (f) {
			if (!f || !f.id || seen[f.id]) return;
			var name = String(f.name || '').trim().slice(0, 40);
			if (!name) return;
			seen[f.id] = 1;
			out.push({ id: String(f.id), name: name });
		});
		return out;
	}

	function readFolders() {
		try {
			docFolders = normalizeFolderList(JSON.parse(storageGet(FOLDERS_KEY, '[]') || '[]'));
		} catch (e) {
			docFolders = [];
		}
		activeFolderId = storageGet(ACTIVE_FOLDER_KEY, '') || '';
		if (activeFolderId && !docFolders.some(function (f) { return f.id === activeFolderId; })) {
			activeFolderId = '';
		}
		if (activeFolderId) activeGroupId = '';
	}

	function writeFolders() {
		storageSet(FOLDERS_KEY, JSON.stringify(docFolders));
		storageSet(ACTIVE_FOLDER_KEY, activeFolderId || '');
	}

	function storeDirHandle(id, handle) {
		folderDirHandles[id] = handle;
		return storeFileHandleRecord('dir:' + id, handle);
	}

	function loadDirHandle(id) {
		if (folderDirHandles[id]) return Promise.resolve(folderDirHandles[id]);
		return loadFileHandleRecord('dir:' + id).then(function (handle) {
			if (handle) folderDirHandles[id] = handle;
			return handle || null;
		});
	}

	function deleteDirHandle(id) {
		delete folderDirHandles[id];
		delete folderTrees[id];
		return deleteFileHandleRecord('dir:' + id);
	}

	function queryDirGranted(handle) {
		if (!handle) return Promise.resolve(false);
		if (typeof handle.queryPermission !== 'function') return Promise.resolve(true);
		return handle.queryPermission({ mode: 'readwrite' }).then(function (state) {
			return state === 'granted';
		}).catch(function () { return false; });
	}

	function collectMarkdownEntries(dirHandle, prefix, out) {
		var skip = { node_modules: 1, '.git': 1 };
		return (async function () {
			for await (var entry of dirHandle.values()) {
				if (entry.kind === 'directory') {
					if (skip[entry.name] || entry.name.charAt(0) === '.') continue;
					await collectMarkdownEntries(entry, prefix ? prefix + '/' + entry.name : entry.name, out);
				} else if (entry.kind === 'file' && MD_FILE_RE.test(entry.name)) {
					out.push({
						rel: prefix ? prefix + '/' + entry.name : entry.name,
						name: entry.name,
						handle: entry
					});
				}
			}
		})();
	}

	function buildFolderTree(files, prev) {
		var root = { name: '', kind: 'dir', children: [] };
		var fileMap = {};
		var collapsed = prev && prev.collapsed ? prev.collapsed : {};
		files.forEach(function (f) {
			fileMap[f.rel] = f.handle;
			var parts = f.rel.split('/');
			var node = root;
			for (var i = 0; i < parts.length; i++) {
				var part = parts[i];
				var isFile = i === parts.length - 1;
				var child = null;
				for (var c = 0; c < node.children.length; c++) {
					if (node.children[c].name === part && node.children[c].kind === (isFile ? 'file' : 'dir')) {
						child = node.children[c];
						break;
					}
				}
				if (!child) {
					child = isFile
						? { name: part, kind: 'file', rel: f.rel }
						: { name: part, kind: 'dir', rel: parts.slice(0, i + 1).join('/'), children: [] };
					node.children.push(child);
				}
				node = child;
			}
		});
		function sortNodes(n) {
			if (!n.children) return;
			n.children.sort(function (a, b) {
				if (a.kind !== b.kind) return a.kind === 'dir' ? -1 : 1;
				return a.name.localeCompare(b.name);
			});
			n.children.forEach(sortNodes);
		}
		sortNodes(root);
		return { root: root, fileMap: fileMap, collapsed: collapsed, ready: true };
	}

	function lookupFolderHandle(tree, rel) {
		if (!tree || !tree.fileMap || !rel) return null;
		if (tree.fileMap[rel]) return { rel: rel, handle: tree.fileMap[rel] };
		var wanted = normalizeSourcePath(rel);
		var keys = Object.keys(tree.fileMap);
		for (var i = 0; i < keys.length; i++) {
			if (normalizeSourcePath(keys[i]) === wanted) return { rel: keys[i], handle: tree.fileMap[keys[i]] };
		}
		return null;
	}

	function resolveFolderHref(fromRel, href) {
		var raw = String(href || '').trim().split('#')[0].split('?')[0];
		if (!raw || /^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.charAt(0) === '/') return null;
		var parts = String(fromRel || '').split('/');
		parts.pop();
		var segs = raw.split('/');
		for (var i = 0; i < segs.length; i++) {
			var seg = segs[i];
			try { seg = decodeURIComponent(seg); } catch (e) { return null; }
			if (!seg || seg === '.') continue;
			if (seg === '..') {
				if (!parts.length) return null;
				parts.pop();
				continue;
			}
			if (seg.indexOf('\\') !== -1 || seg.indexOf('/') !== -1) return null;
			parts.push(seg);
		}
		if (!parts.length || !MD_FILE_RE.test(parts[parts.length - 1])) return null;
		return parts.join('/');
	}

	function rescanFolder(id, opts) {
		opts = opts || {};
		if (!id) return Promise.resolve();
		var serial = ++folderScanSerial;
		return loadDirHandle(id).then(function (handle) {
			if (serial !== folderScanSerial || !handle) return;
			var allowed = opts.assumeGranted ? Promise.resolve(true) : queryDirGranted(handle);
			return allowed.then(function (ok) {
				if (serial !== folderScanSerial) return;
				if (!ok) {
					if (!folderTrees[id]) {
						folderTrees[id] = { denied: true };
						if (activeFolderId === id) renderDocList();
					}
					return;
				}
				var found = [];
				return collectMarkdownEntries(handle, '', found).then(function () {
					if (serial !== folderScanSerial) return;
					if (!docFolders.some(function (f) { return f.id === id; })) return;
					folderTrees[id] = buildFolderTree(found, folderTrees[id]);
					if (activeFolderId === id) renderDocList();
				});
			});
		}).catch(function () { /* leave the previous tree */ });
	}

	function setActiveFolder(id) {
		activeFolderId = id || '';
		activeGroupId = '';
		writeGroups();
		writeFolders();
		renderDocList();
		if (activeFolderId) rescanFolder(activeFolderId);
	}

	function deleteFolder(id) {
		var folder = null;
		for (var i = 0; i < docFolders.length; i++) {
			if (docFolders[i].id === id) folder = docFolders[i];
		}
		if (!folder) return;
		if (!window.confirm(groupLabel('closeFolderConfirm').replace('{name}', folder.name))) return;
		docFolders = docFolders.filter(function (x) { return x.id !== id; });
		deleteDirHandle(id);
		if (activeFolderId === id) activeFolderId = '';
		writeFolders();
		renderDocList();
	}

	function openDirectoryHandle(dirHandle) {
		if (!dirHandle) return Promise.resolve();
		var name = String(dirHandle.name || groupLabel('openFolder')).trim().slice(0, 40);
		if (!name) name = groupLabel('openFolder');
		var id = uid();
		docFolders.push({ id: id, name: name });
		return storeDirHandle(id, dirHandle).then(function () {
			activeFolderId = id;
			activeGroupId = '';
			writeGroups();
			writeFolders();
			renderDocList();
			return rescanFolder(id, { assumeGranted: true });
		});
	}

	function openFolderFile(folderId, rel) {
		var hit = lookupFolderHandle(folderTrees[folderId], rel);
		if (!hit) return;
		var current = findDoc(docsState.activeId);
		if (current && current.folderId === folderId &&
			normalizeSourcePath(current.sourcePath) === normalizeSourcePath(hit.rel)) {
			return;
		}
		if (!confirmLeaveIfDiskDirty()) return;
		hit.handle.getFile().then(function (file) {
			return file.text().then(function (content) {
				var base = hit.rel.split('/').pop().replace(MD_FILE_RE, '');
				openExternalMarkdownFile({
					path: hit.rel,
					name: base,
					content: content,
					handle: hit.handle,
					folderId: folderId
				});
			});
		}).catch(function () {
			window.alert(groupLabel('folderOpenFailed'));
		});
	}

	function scheduleActiveFolderRescan() {
		if (!activeFolderId || document.visibilityState === 'hidden') return;
		clearTimeout(folderRescanTimer);
		folderRescanTimer = setTimeout(function () {
			if (activeFolderId) rescanFolder(activeFolderId);
		}, 200);
	}

	function appendFolderNodes(ul, nodes, tree) {
		var activeDoc = findDoc(docsState.activeId);
		var activeRel = activeDoc && activeDoc.folderId === activeFolderId
			? normalizeSourcePath(activeDoc.sourcePath) : '';
		nodes.forEach(function (node) {
			var li = document.createElement('li');
			li.className = 'folder-node';
			if (node.kind === 'dir') {
				if (tree.collapsed[node.rel]) li.classList.add('is-collapsed');
				var dirBtn = document.createElement('button');
				dirBtn.type = 'button';
				dirBtn.className = 'folder-dir';
				dirBtn.setAttribute('data-rel', node.rel);
				dirBtn.textContent = node.name;
				li.appendChild(dirBtn);
				var child = document.createElement('ul');
				child.className = 'folder-children';
				appendFolderNodes(child, node.children, tree);
				li.appendChild(child);
			} else {
				var fileBtn = document.createElement('button');
				fileBtn.type = 'button';
				fileBtn.className = 'folder-file';
				fileBtn.setAttribute('data-rel', node.rel);
				fileBtn.textContent = node.name;
				if (activeRel && activeRel === normalizeSourcePath(node.rel)) fileBtn.classList.add('is-active');
				li.appendChild(fileBtn);
			}
			ul.appendChild(li);
		});
	}

	function renderFolderTreeInto(list) {
		list.innerHTML = '';
		var tree = folderTrees[activeFolderId];
		if (!tree || !tree.ready) {
			var pending = document.createElement('li');
			pending.className = 'folder-pending';
			pending.textContent = groupLabel(tree && tree.denied ? 'folderNeedsPermission' : 'folderScanning');
			list.appendChild(pending);
			return;
		}
		if (!tree.root.children.length) {
			var empty = document.createElement('li');
			empty.className = 'folder-pending';
			empty.textContent = groupLabel('folderNoFiles');
			list.appendChild(empty);
			return;
		}
		appendFolderNodes(list, tree.root.children, tree);
	}

	window.rtlmdGetGroups = function () { return docsGroups; };
	window.rtlmdReplaceGroups = function (list) {
		docsGroups = normalizeGroupList(list);
		if (activeGroupId && !docsGroups.some(function (g) { return g.id === activeGroupId; })) {
			activeGroupId = '';
		}
		writeGroups();
	};

	function findDoc(id) {
		for (var i = 0; i < docsState.items.length; i++) {
			if (docsState.items[i].id === id) return docsState.items[i];
		}
		return null;
	}

	function formatDocTime(ts) {
		try {
			return new Date(ts).toLocaleString(undefined, {
				month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
			});
		} catch (e) {
			return '';
		}
	}

	function isActiveDocDiskDirty() {
		var doc = findDoc(docsState.activeId);
		if (!doc || !canWriteDocToDisk(doc)) return false;
		var content = $editor && $editor.length ? $editor.val() : doc.content;
		return content !== doc.lastSavedToDisk;
	}

	function isDocDiskDirty(doc) {
		if (!doc || !canWriteDocToDisk(doc)) return false;
		return doc.content !== doc.lastSavedToDisk;
	}

	function markDocSavedToDisk(doc, content) {
		if (!doc) return;
		doc.lastSavedToDisk = content;
	}

	function refreshActiveTitleUi(flash) {
		var doc = findDoc(docsState.activeId);
		var el = document.getElementById('doc-save');
		if (!el || !doc) return;
		var dirty = isActiveDocDiskDirty();
		el.classList.toggle('is-dirty', dirty);
		if (flash === 'saved') {
			el.classList.add('is-saved-flash');
			clearTimeout(refreshActiveTitleUi._flashTimer);
			refreshActiveTitleUi._flashTimer = setTimeout(function () {
				el.classList.remove('is-saved-flash');
			}, 1400);
		}
	}

	function updateActiveTitleUi(/* title */) {
		refreshActiveTitleUi();
	}

	function saveActiveDocToDisk() {
		var doc = findDoc(docsState.activeId);
		if (!doc) return Promise.resolve(false);
		if (doc.pinned) {
			return Promise.resolve(false);
		}

		var content = $editor && $editor.length ? $editor.val() : doc.content;

		function finishSave() {
			doc.content = content;
			markDocSavedToDisk(doc, content);
			doc.updatedAt = Date.now();
			writeDocs(docsState.items);
			storageSet(STORAGE_KEY, content);
			refreshActiveTitleUi('saved');
			renderDocList();
			if (typeof window.rtlmdOnDiskSaved === 'function') {
				window.rtlmdOnDiskSaved(doc);
			}
			return true;
		}

		/* Browser: reuse the real file handle if it's already in memory (restored ahead of
		   time by prefetchFileHandle() when the doc loaded — NOT here, since any async
		   detour, e.g. an IndexedDB round-trip, right before showSaveFilePicker() makes
		   Chrome reject it with "Must be handling a user gesture to show a file picker"). */
		var handle = getFileHandle(doc);
		if (handle) {
			return writeViaFileHandle(handle, content).then(finishSave).catch(function (err) {
				window.alert('Could not save file:\n' + (err && err.message ? err.message : String(err)));
				return false;
			});
		}

		if (doc.sourcePath && window.rtlmdDesktop && typeof window.rtlmdDesktop.saveFile === 'function') {
			/* Desktop app: writes by absolute path directly, no handle needed. */
			return window.rtlmdDesktop.saveFile(doc.sourcePath, content).then(finishSave).catch(function (err) {
				window.alert('Could not save file:\n' + (err && err.message ? err.message : String(err)));
				return false;
			});
		}

		if (!supportsSaveFilePicker()) return Promise.resolve(false);

		/* No usable handle recovered — falls back to Save-As (may create a new file if the
		   original's permission wasn't remembered by the browser). Called directly, still
		   inside the same click/keydown gesture. */
		return pickSaveHandleForDoc(doc).then(function (picked) {
			if (!picked) return false;
			return writeViaFileHandle(picked, content).then(finishSave);
		}).catch(function (err) {
			window.alert('Could not save file:\n' + (err && err.message ? err.message : String(err)));
			return false;
		});
	}

	function renderDocList() {
		var $list = $('#doc-list');
		var $empty = $('#doc-empty');
		if (!$list.length) return;

		renderGroupTabs();
		if (activeFolderId) {
			$list.addClass('is-folder-tree');
			renderFolderTreeInto($list[0]);
			$empty.addClass('hidden');
			return;
		}
		$list.removeClass('is-folder-tree');
		var items = sortDocs(docsState.items).filter(function (doc) {
			if (!activeGroupId) return true;
			return doc.groupId === activeGroupId;
		});
		$list.empty();
		$empty.toggleClass('hidden', docsState.items.length > 0);

		items.forEach(function (doc) {
			var active = doc.id === docsState.activeId;
			var $li = $('<li class="doc-item" role="listitem"></li>');
			if (active) $li.addClass('is-active');
			if (doc.pinned) $li.addClass('is-pinned');
			$li.attr('data-id', doc.id);

			var $open = $('<button type="button" class="doc-open"></button>');
			var listTitle = doc.title || UNTITLED;
			if (isDocDiskDirty(doc)) listTitle += ' ●';
			$open.append($('<span class="doc-title"></span>').text(listTitle));
			$open.append($('<span class="doc-meta"></span>').text(formatDocTime(doc.createdAt || doc.updatedAt)));
			$open.attr('title', doc.sourcePath || doc.title || UNTITLED);

			var lockSvg = doc.pinned
				? '<svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>'
				: '<svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"/></svg>';

			var $pin = $('<button type="button" class="doc-pin icon-btn-xs"></button>')
				.toggleClass('is-pinned', !!doc.pinned)
				.attr('title', doc.pinned ? 'Unlock (allow edits)' : 'Lock (pin & freeze edits)')
				.attr('aria-label', doc.pinned ? 'Unlock document' : 'Lock document')
				.attr('aria-pressed', doc.pinned ? 'true' : 'false')
				.html(lockSvg);

			var $del = $('<button type="button" class="doc-delete icon-btn-xs" title="Delete">×</button>');
			if (doc.pinned) {
				$del.prop('disabled', true).addClass('is-locked').attr('title', 'Unlock before deleting');
			}

			var $group = $('<button type="button" class="doc-group icon-btn-xs" title="' + groupLabel('assignGroup') + '">▦</button>')
				.attr('aria-label', groupLabel('assignGroup'));

			var $actions = $('<div class="doc-actions"></div>');
			var $menu = $('<details class="more-menu doc-more"><summary class="icon-btn-xs"></summary><div class="more-menu-panel"></div></details>');
			$menu.find('summary')
				.attr('title', groupLabel('more'))
				.attr('aria-label', groupLabel('more'))
				.html('<svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>');
			$menu.find('.more-menu-panel').append(
				$pin.text('').append(document.createTextNode(doc.pinned ? groupLabel('unlockDoc') : groupLabel('lockDoc'))).addClass('more-menu-item'),
				$group.text(groupLabel('assignGroup')).addClass('more-menu-item'),
				$('<button type="button" class="doc-duplicate more-menu-item"></button>').text(groupLabel('duplicate')),
				$('<button type="button" class="doc-rename more-menu-item"></button>').text(groupLabel('renameDoc')),
				$del.text(groupLabel('deleteDoc')).addClass('more-menu-item')
			);
			$actions.append($menu);

			$li.append($open, $actions);
			$list.append($li);
		});

		var search = document.getElementById('doc-search');
		if (search && typeof window.rtlmdFilterDocList === 'function') {
			window.rtlmdFilterDocList(search.value);
		}
	}

	function shouldAutoTitle(doc, opts) {
		opts = opts || {};
		return !opts.keepTitle && !doc.titleLocked;
	}

	function setEditorLocked(locked) {
		if (!$editor || !$editor.length) return;
		$editor.prop('readonly', !!locked);
		$('#textbox').toggleClass('is-locked', !!locked);
		$('.md-toolbar .md-tool').prop('disabled', !!locked);
		$('#doc-save').prop('disabled', !!locked);
	}

	function syncActiveEditorLock() {
		var doc = findDoc(docsState.activeId);
		setEditorLocked(!!(doc && doc.pinned));
	}

	function persistActiveFromEditor(opts) {
		opts = opts || {};
		if (!$editor || !$editor.length || !docsState.activeId) return;
		var doc = findDoc(docsState.activeId);
		if (!doc) return;
		if (doc.pinned) {
			/* Locked: keep stored content; snap editor back if it drifted. */
			if ($editor.val() !== doc.content) {
				$editor.val(doc.content || '');
				if (!opts.silentList) renderPreview();
			}
			updateActiveTitleUi(doc.title);
			if (!opts.silentList) renderDocList();
			return;
		}
		var content = $editor.val();
		doc.content = content;
		doc.updatedAt = Date.now();
		if (shouldAutoTitle(doc, opts)) {
			doc.title = titleFromContent(content);
		}
		writeDocs(docsState.items);
		storageSet(STORAGE_KEY, content);
		updateActiveTitleUi(doc.title);
		if (!opts.silentList) renderDocList();
	}

	function loadDocIntoEditor(doc, opts) {
		opts = opts || {};
		docsState.activeId = doc.id;
		storageSet(ACTIVE_ID_KEY, doc.id);
		if (!opts.skipRender) window.rtlmdPendingReadScroll = true;
		if ($editor && $editor.length) {
			$editor.val(doc.content || '');
		}
		syncActiveEditorLock();
		updateActiveTitleUi(doc.title || UNTITLED);
		storageSet(STORAGE_KEY, doc.content || '');
		if (!opts.skipRender) renderPreview();
		renderDocList();
		/* Background restore only — never inside the Save click/keydown handler itself. */
		prefetchFileHandle(doc);
	}

	function createDoc(content, title, opts) {
		opts = opts || {};
		persistActiveFromEditor({ silentList: true });
		var items = docsState.items.slice();
		if (items.length >= MAX_DOCS) {
			items = sortDocs(items);
			var victims = items.filter(function (d) {
				return d.id !== docsState.activeId && !d.pinned;
			});
			while (items.length >= MAX_DOCS && victims.length) {
				var drop = victims.pop();
				items = items.filter(function (d) { return d.id !== drop.id; });
				delete fileHandlesByDocId[drop.id];
				deleteFileHandleRecord(drop.id);
			}
			if (items.length >= MAX_DOCS) {
				window.alert('Document limit (' + MAX_DOCS + ') reached. Unlock or delete one first.');
				return null;
			}
		}
		var now = Date.now();
		var doc = {
			id: uid(),
			title: title || titleFromContent(content || '') || UNTITLED,
			content: content || '',
			pinned: false,
			snapshots: [],
			groupId: opts.groupId !== undefined ? (opts.groupId || null) : (activeGroupId || null),
			readMark: typeof opts.readMark === 'string' ? opts.readMark : '',
			updatedAt: now,
			createdAt: now
		};
		if (opts.sourcePath) doc.sourcePath = opts.sourcePath;
		if (opts.folderId) doc.folderId = opts.folderId;
		if (opts.titleLocked) doc.titleLocked = true;
		if (opts.sourcePath || opts.fileHandle) markDocSavedToDisk(doc, doc.content);
		if (opts.fileHandle) attachFileHandle(doc, opts.fileHandle);
		items.unshift(doc);
		writeDocs(items);
		loadDocIntoEditor(doc);
		return doc;
	}

	function openDoc(id) {
		if (!id || id === docsState.activeId) return;
		if (!confirmLeaveIfDiskDirty()) return;
		var doc = findDoc(id);
		if (!doc) return;
		persistActiveFromEditor({ silentList: true });
		loadDocIntoEditor(doc);
		if (isMobile()) {
			setSidebarOpen(false);
		}
	}

	function renameDoc(id) {
		var doc = findDoc(id);
		if (!doc) return;
		var next = window.prompt('Document name:', doc.title || UNTITLED);
		if (next === null) return;
		next = String(next).trim().slice(0, 80);
		if (!next) next = UNTITLED;
		doc.title = next;
		doc.titleLocked = true;
		writeDocs(docsState.items);
		if (doc.id === docsState.activeId) updateActiveTitleUi(doc.title);
		renderDocList();
	}

	function togglePinDoc(id) {
		var doc = findDoc(id);
		if (!doc) return;
		if (doc.id === docsState.activeId && !doc.pinned) {
			persistActiveFromEditor({ silentList: true });
		}
		doc.pinned = !doc.pinned;
		writeDocs(docsState.items);
		renderDocList();
		if (doc.id === docsState.activeId) {
			if (doc.pinned && $editor && $editor.length) {
				$editor.val(doc.content || '');
				renderPreview();
			}
			syncActiveEditorLock();
			refreshActiveTitleUi();
		}
	}

	function deleteDoc(id) {
		if (docsState.items.length <= 1) {
			window.alert('At least one document must remain.');
			return;
		}
		var doc = findDoc(id);
		if (!doc) return;
		if (doc.pinned) {
			window.alert('Unlock "' + (doc.title || UNTITLED) + '" before deleting it.');
			return;
		}
		if (!window.confirm('Delete "' + (doc.title || UNTITLED) + '"?')) return;
		var wasActive = doc.id === docsState.activeId;
		var items = docsState.items.filter(function (d) { return d.id !== id; });
		delete fileHandlesByDocId[id];
		deleteFileHandleRecord(id);
		writeDocs(items);
		if (wasActive) {
			loadDocIntoEditor(sortDocs(items)[0]);
		} else {
			renderDocList();
		}
	}

	function migrateLegacyContent() {
		var legacy = storageGet(STORAGE_KEY, null);
		if (!legacy) legacy = storageGet('content', null);
		if (legacy === null || legacy === '') return null;
		return {
			id: uid(),
			title: titleFromContent(legacy),
			content: legacy,
			pinned: false,
			updatedAt: Date.now(),
			createdAt: Date.now()
		};
	}

	function ensureDocsBootstrapped(seedContent) {
		readGroups();
		readFolders();
		var existing = readDocsRaw();
		if (existing && existing.length) {
			docsState.items = existing.map(function (d) {
				return {
					id: d.id || uid(),
					title: d.title || titleFromContent(d.content) || UNTITLED,
					content: typeof d.content === 'string' ? d.content : '',
					pinned: !!d.pinned,
					sourcePath: d.sourcePath || null,
					titleLocked: !!d.titleLocked,
					lastSavedToDisk: typeof d.lastSavedToDisk === 'string' ? d.lastSavedToDisk : null,
					snapshots: Array.isArray(d.snapshots) ? d.snapshots : [],
					groupId: d.groupId || null,
					folderId: d.folderId || null,
					readMark: typeof d.readMark === 'string' ? d.readMark : '',
					updatedAt: d.updatedAt || Date.now(),
					createdAt: d.createdAt || d.updatedAt || Date.now()
				};
			});
			docsState.items.forEach(function (doc) {
				if (doc.sourcePath && doc.lastSavedToDisk === null) {
					markDocSavedToDisk(doc, doc.content);
				}
			});
			writeDocs(docsState.items);
			var wanted = storageGet(ACTIVE_ID_KEY, null);
			var active = (wanted && findDoc(wanted)) || sortDocs(docsState.items)[0];
			loadDocIntoEditor(active, { skipRender: false });
			if (activeFolderId) rescanFolder(activeFolderId);
			return;
		}

		var migrated = migrateLegacyContent();
		if (migrated) {
			writeDocs([migrated]);
			loadDocIntoEditor(migrated);
			if (activeFolderId) rescanFolder(activeFolderId);
			return;
		}

		var content = typeof seedContent === 'string' ? seedContent : '';
		var doc = {
			id: uid(),
			title: titleFromContent(content),
			content: content,
			pinned: false,
			updatedAt: Date.now(),
			createdAt: Date.now()
		};
		writeDocs([doc]);
		loadDocIntoEditor(doc);
		if (activeFolderId) rescanFolder(activeFolderId);
	}

	function deleteUnlockedDocs() {
		var removing = docsState.items.filter(function (d) { return !d.pinned; });
		if (!removing.length) return;
		var msg = groupLabel('deleteUnlockedConfirm').replace('{n}', String(removing.length));
		if (!window.confirm(msg)) return;
		removing.forEach(function (d) {
			delete fileHandlesByDocId[d.id];
			deleteFileHandleRecord(d.id);
		});
		var items = docsState.items.filter(function (d) { return d.pinned; });
		var activeGone = !items.some(function (d) { return d.id === docsState.activeId; });
		if (!items.length) {
			var now = Date.now();
			items = [{
				id: uid(),
				title: UNTITLED,
				content: '',
				pinned: false,
				snapshots: [],
				groupId: null,
				readMark: '',
				updatedAt: now,
				createdAt: now
			}];
			activeGone = true;
		}
		writeDocs(items);
		if (activeGone) loadDocIntoEditor(items[0]);
		else renderDocList();
	}

	function bindDocsUi() {
		$('#doc-new').on('click', function () {
			if (!confirmLeaveIfDiskDirty()) return;
			createDoc('# New document\n\n');
		});

		$('#doc-open').on('click', function () {
			if (!confirmLeaveIfDiskDirty()) return;
			openMarkdownFromDisk();
		});

		$('#doc-delete-unlocked').on('click', function () {
			deleteUnlockedDocs();
		});

		$('#doc-save').on('click', function () {
			persistActiveFromEditor();
			saveActiveDocToDisk();
		});

		$('#doc-file-input').on('change', onDocFileInputChange);

		$('#doc-list').on('click', '.doc-open', function () {
			openDoc($(this).closest('.doc-item').data('id'));
		});

		$('#doc-groups').on('click', '.doc-group-del', function (e) {
			e.preventDefault();
			e.stopPropagation();
			var tab = $(this).closest('.doc-group-tab');
			var id = String(tab.attr('data-id') || '');
			if (tab.attr('data-kind') === 'folder') deleteFolder(id);
			else deleteGroup(id);
		});

		$('#doc-groups').on('dblclick', '.doc-group-tab', function (e) {
			e.preventDefault();
			if ($(this).attr('data-kind') === 'folder') return;
			var id = String($(this).attr('data-id') || '');
			if (id) renameGroup(id);
		});

		$('#doc-groups').on('click', '.doc-group-tab', function (e) {
			if (e.target.closest && e.target.closest('.doc-group-del')) return;
			var id = String($(this).attr('data-id') || '');
			if ($(this).attr('data-kind') === 'folder') setActiveFolder(id);
			else setActiveGroup(id);
		});

		$('#doc-list').on('click', '.folder-dir', function (e) {
			e.stopPropagation();
			var tree = folderTrees[activeFolderId];
			if (!tree || !tree.collapsed) return;
			var rel = String($(this).attr('data-rel') || '');
			tree.collapsed[rel] = !tree.collapsed[rel];
			renderDocList();
		});

		$('#doc-list').on('click', '.folder-file', function (e) {
			e.stopPropagation();
			openFolderFile(activeFolderId, String($(this).attr('data-rel') || ''));
		});

		$('#output').on('click', 'a', function (e) {
			if (!activeFolderId) return;
			var href = this.getAttribute('href');
			if (!href || href.charAt(0) === '#' || /^[a-z][a-z0-9+.-]*:/i.test(href)) return;
			var path = href.split('#')[0].split('?')[0];
			if (!MD_FILE_RE.test(path.split('/').pop())) return;
			var doc = findDoc(docsState.activeId);
			if (!doc || doc.folderId !== activeFolderId || !doc.sourcePath) return;
			e.preventDefault();
			var rel = resolveFolderHref(doc.sourcePath, href);
			if (!rel || !lookupFolderHandle(folderTrees[activeFolderId], rel)) return;
			openFolderFile(activeFolderId, rel);
		});

		$(window).on('focus', scheduleActiveFolderRescan);
		document.addEventListener('visibilitychange', function () {
			if (document.visibilityState === 'visible') scheduleActiveFolderRescan();
		});

		$('#doc-groups').on('click', '.doc-group-add', function () {
			addGroup();
		});

		$('#doc-list').on('click', '.doc-group', function (e) {
			e.stopPropagation();
			assignDocGroup($(this).closest('.doc-item').data('id'));
		});

		$('#doc-list').on('click', '.doc-duplicate', function (e) {
			e.stopPropagation();
			if (typeof window.rtlmdDuplicateDoc === 'function') {
				window.rtlmdDuplicateDoc($(this).closest('.doc-item').data('id'));
			}
		});

		$('#doc-list').on('click', '.doc-rename', function (e) {
			e.stopPropagation();
			renameDoc($(this).closest('.doc-item').data('id'));
		});

		$('#doc-list').on('click', '.doc-pin', function (e) {
			e.stopPropagation();
			togglePinDoc($(this).closest('.doc-item').data('id'));
		});

		$('#doc-list').on('click', '.doc-delete', function (e) {
			e.stopPropagation();
			deleteDoc($(this).closest('.doc-item').data('id'));
		});

		$('#sidebar-toggle').on('click', function () {
			if (isFullview()) {
				setFullview(false);
				setSidebarOpen(true);
				return;
			}
			setSidebarOpen(document.documentElement.classList.contains('sidebar-collapsed'));
		});

		$('#sidebar-backdrop').on('click', function () {
			setSidebarOpen(false);
		});

		$(window).on('beforeunload', function (e) {
			persistActiveFromEditor({ silentList: true, keepTitle: false });
			if (isActiveDocDiskDirty()) {
				e.preventDefault();
				e.returnValue = '';
			}
		});
	}

/* ===== src: app/js/src/core/50-selfcheck.js ===== */
/* ── 50-selfcheck.js ──
   ?selfcheck=1 regression guards (titles, escape, sanitize, word export…). */
	function runDocsSelfCheck() {
		var fails = [];
		function ok(cond, msg) {
			if (!cond) fails.push(msg);
		}
		ok(titleFromContent('# Hello world\n\nx') === 'Hello world', 'heading title');
		ok(titleFromContent('   ') === UNTITLED, 'empty title');
		ok(titleFromContent('First line\nsecond') === 'First line', 'first line title');
		ok(!shouldAutoTitle({ titleLocked: true }, {}), 'locked title skips auto');
		ok(shouldAutoTitle({}, {}), 'unlocked title still auto');
		ok(!!uid() && uid() !== uid(), 'uid uniqueness');
		ok(slugifyFilename('a/b:c').indexOf('/') === -1, 'slugify');
		ok(sortDocs([
			{ id: 'a', createdAt: 1 },
			{ id: 'b', createdAt: 3 },
			{ id: 'c', createdAt: 2 }
		]).map(function (d) { return d.id; }).join('') === 'bca', 'sort by createdAt');
		ok(sortDocs([
			{ id: 'a', createdAt: 3, pinned: false },
			{ id: 'b', createdAt: 1, pinned: true },
			{ id: 'c', createdAt: 2, pinned: false }
		]).map(function (d) { return d.id; }).join('') === 'bac', 'pinned first');
		ok(wrapSelection('hi', '**', '**') === '**hi**', 'wrap selection');
		ok(prefixLines('a\nb', '- ') === '- a\n- b', 'prefix lines');
		ok(escapeHtml('<?php $t->id()') === '&lt;?php $t-&gt;id()', 'escape php fence');
		ok(parseMarkdown('```php\n<?php\n$table->id();\n```').indexOf('&lt;?php') !== -1, 'php fence stays text');
		ok(parseMarkdown('```php\n<?php\n$table->id();\n```').indexOf('language-php"><code') === -1, 'php fence no nest leak');
		(function () {
			var html = parseMarkdown("x `'y'` z");
			ok(html.indexOf('&amp;#39;') === -1 && html.indexOf('&amp;amp;') === -1, 'codespan no double-escape');
			var probe = document.createElement('div');
			probe.innerHTML = html;
			var codeEl = probe.querySelector('code.codespan');
			ok(!!codeEl && codeEl.textContent === "'y'", 'codespan keeps quotes');
		})();
		(function () {
			/* Regression guard: a literal `$$...$$`/`$...$` shown as *code* (explaining
			   KaTeX/shell syntax, prices in a code sample, etc.) must stay literal text —
			   not be treated as real math — and must never corrupt/truncate the rest of
			   the document (reported real-world case: pasting a message that contained
			   `` `$$E=mc^2$$` `` inside a sentence blanked out everything after it). */
			var html = parseMarkdown(
				'before (`$$E=mc^2$$`, `$a+b$`) after\n\n' +
				'```\ncode with $$still not math$$ and $1 too\n```\n\n' +
				'tail paragraph stays visible'
			);
			ok(html.indexOf('katex') === -1, 'code-fenced/code-span $ is not treated as math');
			ok(html.indexOf('rtlmd-math-ph') === -1, 'no leftover math placeholder markers');
			ok(html.indexOf('tail paragraph stays visible') !== -1, 'content after inline code with $ is not swallowed');
		})();
		(function () {
			/* P0 security regression guard: untrusted raw HTML in a document (e.g. a
			   downloaded/shared .md file) must never reach the live DOM unsanitized. */
			var html = parseMarkdown(
				'<script>window.__rtlmdXssProbe = 1;<\/script>\n\n' +
				'![x](javascript:alert(1))\n\n' +
				'<img src="x" onerror="window.__rtlmdXssProbe = 1">'
			);
			ok(html.indexOf('<script') === -1, 'sanitize strips <script> tags');
			ok(html.indexOf('onerror') === -1, 'sanitize strips inline event-handler attributes');
			ok(html.indexOf('javascript:') === -1, 'sanitize strips javascript: URIs');
		})();
		(function () {
			var el = document.createElement('code');
			el.textContent = "'این سند خرید' and $x";
			enhanceCodeBidi(el);
			var bdi = el.querySelector('bdi.code-bidi');
			ok(!!bdi && bdi.textContent === 'این سند خرید', 'code bidi wraps Persian run');
			ok(el.textContent.indexOf('$x') !== -1, 'code bidi keeps Latin token');
		})();
		(function () {
			ok(normalizeMermaidSource('Q -->|مثال: 3\\|4500| Q3') === 'Q -->|مثال: 3#124;4500| Q3', 'mermaid escaped pipe normalized');
			ok(detectSmartDir('QR بود؟', 'ltr') === 'rtl', 'smart dir detects RTL after technical acronym');
			ok(detectSmartDir('RFID روی دستگاه در عمل مثل اثرانگشت است', 'ltr') === 'rtl', 'smart dir detects RTL starting with RFID');
			ok(detectSmartDir('Hello world this is English', 'rtl') === 'ltr', 'smart dir detects pure English as LTR');
			ok(flipArrowsInRtlText('ورود → ثبت + کمد') === 'ورود ← ثبت + کمد', 'arrow flip converts rightward arrow in RTL text');
			ok(flipArrowsInRtlText('مرحله ۱ -> مرحله ۲') === 'مرحله ۱ <- مرحله ۲', 'arrow flip converts spaced ASCII arrow in RTL text');
			ok(flipArrowsInRtlText('$table->id()') === '$table->id()', 'arrow flip preserves unspaced code arrow');
			ok(flipArrowsInRtlText('مثال: 3|4500').indexOf('\u200E3|4500\u200E') !== -1, 'compound numeric pipe token guarded with LRM');
			ok(parseMarkdown('flowchart TD\n    A --> B\n    B --> C').indexOf('class="mermaid"') !== -1, 'bare unfenced flowchart rendered as mermaid');
			ok(parseMarkdown('```\nflowchart TD\n    A --> B\n```').indexOf('class="mermaid"') !== -1, 'untagged fence flowchart rendered as mermaid');
		})();
		ok(storageGet(SCROLL_SYNC_KEY, '0') === '0' || storageGet(SCROLL_SYNC_KEY, '0') === '1', 'scroll sync pref');
		ok(typeof setScrollSync === 'function' && scrollSyncOn === (storageGet(SCROLL_SYNC_KEY, '0') === '1'), 'scroll sync default wiring');
		var ranges = sourceBlockRanges('# Title\n\nHello\n');
		ok(ranges.length === 2 && ranges[0].start === 1 && ranges[1].start === 3, 'scroll sync block ranges');
		(function () {
			/* Word export guard: the .doc payload must be self-contained and styled. */
			var w = buildWordDocument('Selfcheck');
			ok(w.indexOf('<style>') !== -1 && w.indexOf('.markdown-body h1') !== -1, 'word export embeds stylesheet');
			ok(w.indexOf('WordSection1') !== -1, 'word export has Word section/page setup');
			ok(w.indexOf('<script') === -1, 'word export strips scripts');
			ok(w.indexOf('code-copy') === -1 && w.indexOf('code-lang') === -1, 'word export strips preview-only code chrome');
		})();
		if (fails.length) {
			console.error('[rtlmd selfcheck] FAIL', fails);
			window.alert('Self-check failed: ' + fails.join(', '));
		} else {
			console.info('[rtlmd selfcheck] OK');
		}
	}

/* ===== src: app/js/src/core/60-editor-preview.js ===== */
/* ── 60-editor-preview.js ──
   Editor binding base, renderPreview() pipeline, code copy buttons, clipboard. */
	var $editor = null;
	var rafPending = false;

	function renderPreview() {
		if (!$editor || !$editor.length) return;
		try {
			$('#output').html(parseMarkdown($editor.val()));
		} catch (err) {
			$('#output').html('<p class="render-error">Markdown render error</p>');
			scrollMapReady = false;
			return;
		}
		highlightCode();
		attachCodeCopyButtons();
		renderMermaid();
		enhancePreviewImages();
		refreshScrollMaps();
		if (typeof window.rtlmdAfterPreview === 'function') {
			window.rtlmdAfterPreview();
		}
	}

	var CODE_COPY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>';

	function attachCodeCopyButtons() {
		var copyLabel = typeof t === 'function' ? t('copyCode') : 'Copy code';
		var doneLabel = typeof t === 'function' ? t('copyDocDone') : 'Copied';
		var failLabel = typeof t === 'function' ? t('copyDocFail') : 'Copy failed';
		$('#output pre.code-block').each(function () {
			var pre = this;
			if (pre.querySelector('.code-copy')) return;
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'code-copy';
			btn.innerHTML = CODE_COPY_SVG;
			btn.setAttribute('title', copyLabel);
			btn.setAttribute('aria-label', copyLabel);
			btn.addEventListener('click', function () {
				var code = pre.querySelector('code');
				var text = code ? code.textContent : '';
				copyText(text).then(function () {
					btn.classList.add('is-copied');
					btn.setAttribute('title', doneLabel);
					btn.setAttribute('aria-label', doneLabel);
					setTimeout(function () {
						btn.classList.remove('is-copied');
						btn.setAttribute('title', copyLabel);
						btn.setAttribute('aria-label', copyLabel);
					}, 1200);
				}).catch(function () {
					btn.setAttribute('title', failLabel);
					setTimeout(function () {
						btn.setAttribute('title', copyLabel);
						btn.setAttribute('aria-label', copyLabel);
					}, 1200);
				});
			});
			pre.insertBefore(btn, pre.firstChild);
		});
	}

	function copyText(text) {
		if (navigator.clipboard && navigator.clipboard.writeText) {
			return navigator.clipboard.writeText(text);
		}
		return new Promise(function (resolve, reject) {
			var ta = document.createElement('textarea');
			ta.value = text;
			ta.setAttribute('readonly', '');
			ta.style.position = 'fixed';
			ta.style.left = '-9999px';
			document.body.appendChild(ta);
			ta.select();
			try {
				if (!document.execCommand('copy')) throw new Error('copy failed');
				resolve();
			} catch (e) {
				reject(e);
			} finally {
				ta.remove();
			}
		});
	}

/* ===== src: app/js/src/core/70-toolbar.js ===== */
/* ── 70-toolbar.js ──
   Markdown toolbar actions (bold, lists, table, task…). */
	function wrapSelection(selected, before, after) {
		return before + (selected || '') + after;
	}

	function prefixLines(selected, prefix) {
		var src = selected || '';
		if (!src) return prefix;
		return src.split(/\r?\n/).map(function (line) {
			return prefix + line;
		}).join('\n');
	}

	function applyMdTool(action) {
		if (!$editor || !$editor.length) return;
		var active = findDoc(docsState.activeId);
		if (active && active.pinned) return;
		var el = $editor[0];
		var start = el.selectionStart;
		var end = el.selectionEnd;
		var value = el.value;
		var selected = value.slice(start, end);
		var insert = '';
		var cursor = null;

		switch (action) {
			case 'bold':
				insert = wrapSelection(selected || 'bold', '**', '**');
				break;
			case 'italic':
				insert = wrapSelection(selected || 'italic', '*', '*');
				break;
			case 'heading':
				insert = selected ? prefixLines(selected, '## ') : '## Heading';
				break;
			case 'code':
				insert = wrapSelection(selected || 'code', '`', '`');
				break;
			case 'codeblock':
				insert = '```\n' + (selected || 'code') + '\n```';
				break;
			case 'link':
				insert = '[' + (selected || 'text') + '](https://)';
				cursor = start + insert.lastIndexOf('https://') + 'https://'.length;
				break;
			case 'ul':
				insert = selected ? prefixLines(selected, '- ') : '- item';
				break;
			case 'ol':
				insert = selected ? prefixLines(selected, '1. ') : '1. item';
				break;
			case 'quote':
				insert = selected ? prefixLines(selected, '> ') : '> quote';
				break;
			case 'hr':
				insert = '\n\n---\n\n';
				break;
			case 'strike':
				insert = wrapSelection(selected || 'text', '~~', '~~');
				break;
			case 'table':
				insert = selected || '| Column 1 | Column 2 |\n| --- | --- |\n| Cell | Cell |';
				break;
			case 'task':
				insert = selected ? prefixLines(selected, '- [ ] ') : '- [ ] Task';
				break;
			case 'image':
				insert = '![' + (selected || 'alt') + '](https://)';
				cursor = start + insert.lastIndexOf('https://') + 'https://'.length;
				break;
			default:
				return;
		}

		el.value = value.slice(0, start) + insert + value.slice(end);
		var nextPos = cursor != null ? cursor : start + insert.length;
		el.focus();
		el.setSelectionRange(nextPos, nextPos);
		onEditorChange();
	}

	function bindMarkdownToolbar() {
		$('.md-toolbar').on('click', '.md-tool', function () {
			applyMdTool($(this).data('md'));
		});
	}

/* ===== src: app/js/src/core/80-export.js ===== */
/* ── 80-export.js ──
   Standalone exports: HTML/Markdown/PDF/image, Word-HTML (.doc) builder, editor change loop. */
	function saveContent() {
		persistActiveFromEditor({ silentList: true });
		var doc = findDoc(docsState.activeId);
		if (!doc) return;
		var $active = $('#doc-list .doc-item.is-active');
		if (!$active.length) return;
		$active.find('.doc-title').text(doc.title || UNTITLED);
		$active.find('.doc-meta').text(formatDocTime(doc.createdAt || doc.updatedAt));
		$active.find('.doc-open').attr('title', doc.title || UNTITLED);
	}

	function downloadFile(content, filename, type) {
		var blob = new Blob([content], { type: type + ';charset=utf-8' });
		var url = URL.createObjectURL(blob);
		var link = document.createElement('a');
		link.href = url;
		link.download = filename;
		document.body.appendChild(link);
		link.click();
		link.remove();
		setTimeout(function () { URL.revokeObjectURL(url); }, 0);
	}

	function downloadDataUrl(dataUrl, filename) {
		var link = document.createElement('a');
		link.href = dataUrl;
		link.download = filename;
		document.body.appendChild(link);
		link.click();
		link.remove();
	}

	function loadScriptOnce(src, globalName) {
		if (globalName && window[globalName]) return Promise.resolve();
		var existing = document.querySelector('script[data-rtlmd-src="' + src + '"]');
		if (existing) {
			return new Promise(function (resolve, reject) {
				if (globalName && window[globalName]) return resolve();
				existing.addEventListener('load', function () { resolve(); });
				existing.addEventListener('error', reject);
			});
		}
		return new Promise(function (resolve, reject) {
			var script = document.createElement('script');
			script.src = src;
			script.async = true;
			script.setAttribute('data-rtlmd-src', src);
			script.onload = function () { resolve(); };
			script.onerror = reject;
			document.head.appendChild(script);
		});
	}

	function prepareExportRoot() {
		var clone = document.getElementById('output').cloneNode(true);
		stripPreviewChrome(clone);
		$(clone).find('script').remove();
		$(clone).find('.code-copy').remove();
		$(clone).find('[data-cursor-ref]').removeAttr('data-cursor-ref');
		$(clone).find('[tabindex]').removeAttr('tabindex');
		return clone;
	}

	function exportNeedsMermaid(root) {
		var wraps = root.querySelectorAll('.mermaid-wrap');
		for (var i = 0; i < wraps.length; i++) {
			if (!wraps[i].querySelector('svg')) return true;
		}
		return false;
	}

	function exportNeedsPrism(root) {
		return !!root.querySelector('pre.code-block code');
	}

	/* ponytail: standalone export CSS — mirrors preview styles without daisyui */
	function exportStylesheet(forPrint) {
		return [
			'@font-face{font-family:Vazirmatn;src:local("Vazirmatn"),local("Tahoma");font-weight:400;font-style:normal}',
			'@font-face{font-family:"Fira Code";src:local("Fira Code"),local(Consolas);font-weight:400;font-style:normal}',
			forPrint ? '@page{size:A4;margin:1.4cm 1.2cm}' : '',
			'*{box-sizing:border-box}',
			'html,body{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;color-adjust:exact!important}',
			'body{margin:0;padding:' + (forPrint ? '0' : '2rem') + ';font-family:Vazirmatn,Tahoma,sans-serif;font-size:' + (forPrint ? '11pt' : '1.0625rem') + ';line-height:1.85;color:#18181b;background:#fff;direction:' + contentDir + '}',
			'.markdown-body{max-width:' + (forPrint ? 'none' : '52rem') + ';margin:0 auto;overflow-wrap:break-word}',
			'.markdown-body>:first-child{margin-top:0}',
			'.markdown-body>:last-child{margin-bottom:0}',
			'.markdown-body h1,.markdown-body h2,.markdown-body h3,.markdown-body h4,.markdown-body h5,.markdown-body h6{font-weight:700;line-height:1.35;margin:1.4em 0 .55em;page-break-after:avoid;break-after:avoid-page}',
			'.markdown-body h1{font-size:1.7em;padding-bottom:.3em;border-bottom:2px solid #e4e4e7}',
			'.markdown-body h2{font-size:1.35em;padding-bottom:.25em;border-bottom:1px solid #e4e4e7}',
			'.markdown-body h3{font-size:1.15em}',
			'.markdown-body p{margin:0 0 1em}',
			'.markdown-body strong,.markdown-body b,.markdown-body em,.markdown-body i,.markdown-body del,.markdown-body s,.markdown-body a{unicode-bidi:isolate}',
			'.markdown-body a{color:#2563eb}',
			'.markdown-body ul,.markdown-body ol{margin:0 0 1em;padding-inline-start:1.6em;list-style-position:outside}',
			'.markdown-body ul{list-style-type:disc}',
			'.markdown-body ol{list-style-type:decimal}',
			'.markdown-body li{display:list-item;margin-bottom:.4em}',
			'.markdown-body blockquote{margin:0 0 1em;padding:.45em 0 .45em 1.1em;border-inline-start:4px solid #93c5fd;opacity:.95;page-break-inside:avoid;break-inside:avoid}',
			'.markdown-body hr{border:none;border-top:1px solid #e4e4e7;margin:1.75em 0}',
			'.markdown-body img{max-width:100%;height:auto;border-radius:.35rem;page-break-inside:avoid;break-inside:avoid}',
			'.markdown-body code:not(pre code){direction:ltr;unicode-bidi:isolate;font-family:"Fira Code",Vazirmatn,Consolas,monospace;font-size:.88em;padding:.15em .45em;border-radius:.3em;color:#3f3f46;background:#f4f4f5;border:1px solid #d4d4d8}',
			'.markdown-body pre.code-block{direction:ltr;unicode-bidi:isolate;text-align:left;position:relative;margin:.65em 0 1em;padding:0;border-radius:.45rem;overflow:hidden;border:1px solid #334155;background:#1e293b!important;box-shadow:none;line-height:1.6;page-break-inside:avoid;break-inside:avoid}',
			'.markdown-body pre.code-block .code-lang{position:absolute;top:0;inset-inline-end:0;z-index:1;padding:.3em .75em;font-family:"Fira Code",Consolas,monospace;font-size:.62em;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:#94a3b8;background:rgba(0,0,0,.35);border-end-start-radius:.3rem}',
			'.markdown-body pre.code-block code{direction:ltr;unicode-bidi:isolate;display:block;font-family:"Fira Code",Vazirmatn,Consolas,monospace;font-size:' + (forPrint ? '8.5pt' : '.875em') + ';line-height:1.6;color:#e2e8f0!important;background:#1e293b!important;padding:1.1em 1.2em;white-space:' + (forPrint ? 'pre-wrap' : 'pre') + ';overflow-x:' + (forPrint ? 'visible' : 'auto') + ';tab-size:2;word-break:break-word}',
			'.markdown-body pre.code-block code .code-bidi{font-family:Vazirmatn,Tahoma,sans-serif;font-style:normal}',
			'.markdown-body .mermaid-wrap{direction:ltr;unicode-bidi:isolate;margin:0 0 1em;padding:1em .75em;overflow:hidden;border:1px solid #cbd5e1;border-radius:.45rem;background:#f8fafc;text-align:center;page-break-inside:avoid;break-inside:avoid}',
			'.markdown-body pre.mermaid{margin:0;padding:0;background:transparent;border:none;box-shadow:none;text-align:center;white-space:pre-wrap}',
			'.markdown-body .mermaid-wrap svg{max-width:100%!important;height:auto!important}',
			'.markdown-body .mermaid-wrap foreignObject [dir="rtl"]{direction:rtl;unicode-bidi:isolate}',
			'.markdown-body .table-scroll{overflow-x:auto;margin:0 0 1em;border:1px solid #cbd5e1;border-radius:.35rem}',
			'.markdown-body .table-scroll table{width:max-content;min-width:100%;margin:0;border:none}',
			'.markdown-body table{width:100%;margin:0 0 1em;border-collapse:collapse;font-size:.92em;border:1.5px solid #cbd5e1;background:#fff;page-break-inside:auto}',
			'.markdown-body tr{page-break-inside:avoid;break-inside:avoid}',
			'.markdown-body th,.markdown-body td{padding:.55em .8em;border:1px solid #cbd5e1;text-align:start;vertical-align:top}',
			'.markdown-body th{font-weight:700;background:#f1f5f9!important}',
			'.markdown-body tbody tr:nth-child(even){background:#f8fafc!important}',
			/* prism-tomorrow fallback — works offline when tokens already exported */
			'.token.comment,.token.prolog,.token.doctype,.token.cdata{color:#999}',
			'.token.punctuation{color:#ccc}',
			'.token.property,.token.tag,.token.boolean,.token.number,.token.constant,.token.symbol,.token.deleted{color:#f92672}',
			'.token.selector,.token.attr-name,.token.string,.token.char,.token.builtin,.token.inserted{color:#a6e22e}',
			'.token.operator,.token.entity,.token.url,.language-css .token.string,.style .token.string{color:#f8f8f2}',
			'.token.atrule,.token.attr-value,.token.keyword{color:#66d9ef}',
			'.token.function,.token.class-name{color:#e6db74}',
			'.token.regex,.token.important,.token.variable{color:#fd971f}',
			forPrint ? [
				'@media print{',
				'a{color:inherit;text-decoration:none}',
				'a[href]::after{content:none!important}',
				'pre.code-block,.mermaid-wrap,blockquote,img{page-break-inside:avoid;break-inside:avoid-page}',
				'h1,h2,h3,h4{page-break-after:avoid;break-after:avoid-page}',
				'}'
			].join('') : ''
		].join('');
	}

	/* ponytail: Word (.doc) export — Word-HTML with embedded styles.
	   Unlike the live preview (tailwind/daisyui classes), the .doc file must be
	   self-contained: Word has no access to the app CSS, understands only a
	   subset of CSS (no logical properties, no :not(), no flex), and prints
	   dark code themes badly — so this ships a dedicated light, print-safe
	   stylesheet plus Word section/page metadata. */
	function wordStylesheet() {
		var rtl = contentDir === 'rtl';
		var listSide = rtl ? 'margin-right:1.6em;margin-left:0' : 'margin-left:1.6em;margin-right:0';
		var quoteBorder = rtl ? 'border-right:4px solid #93c5fd' : 'border-left:4px solid #93c5fd';
		var quotePad = rtl ? 'padding:.45em 1em .45em 0' : 'padding:.45em 0 .45em 1em';
		/* ponytail: explicit physical alignment — Word maps h1-h6 to its built-in
		   Heading styles (left-aligned), so without this RTL headings fall back
		   to left while body paragraphs follow dir. Applied on the container for
		   inheritance plus directly on headings to beat the built-in styles. */
		var baseAlign = rtl ? 'text-align:right' : 'text-align:left';
		return [
			'@page WordSection1{size:595.3pt 841.9pt;margin:72pt 72pt 72pt 72pt;mso-header-margin:35.4pt;mso-footer-margin:35.4pt}',
			'div.WordSection1{page:WordSection1}',
			'body{margin:0;padding:0;font-family:Vazirmatn,Tahoma,Arial,sans-serif;font-size:11pt;line-height:1.8;color:#18181b;background:#fff;direction:' + contentDir + ';mso-bidi-font-family:Tahoma}',
			'.markdown-body{max-width:100%;margin:0;overflow-wrap:break-word;word-wrap:break-word;' + baseAlign + '}',
			'.markdown-body h1,.markdown-body h2,.markdown-body h3,.markdown-body h4,.markdown-body h5,.markdown-body h6{font-family:Vazirmatn,Tahoma,Arial,sans-serif;font-weight:700;line-height:1.4;margin:1.2em 0 .5em;color:#18181b;mso-bidi-font-weight:bold;page-break-after:avoid;' + baseAlign + '}',
			'.markdown-body h1{font-size:20pt;padding-bottom:.25em;border-bottom:2px solid #e4e4e7}',
			'.markdown-body h2{font-size:16pt;padding-bottom:.2em;border-bottom:1px solid #e4e4e7}',
			'.markdown-body h3{font-size:13pt}',
			'.markdown-body h4{font-size:11.5pt}',
			'.markdown-body h5,.markdown-body h6{font-size:11pt}',
			'.markdown-body p{margin:0 0 1em}',
			'.markdown-body ul,.markdown-body ol{margin:0 0 1em;' + listSide + ';padding:0}',
			'.markdown-body li{margin-bottom:.35em}',
			'.markdown-body a{color:#2563eb;text-decoration:underline}',
			'.markdown-body blockquote{margin:0 0 1em;' + quotePad + ';' + quoteBorder + ';color:#334155;background:#f8fafc}',
			'.markdown-body hr{border:none;border-top:1px solid #cbd5e1;margin:1.5em 0}',
			'.markdown-body img{max-width:100%;height:auto}',
			'.markdown-body table{width:100%;margin:0 0 1em;border-collapse:collapse;font-size:10pt;border:1.5pt solid #94a3b8;background:#fff}',
			'.markdown-body th,.markdown-body td{padding:6pt 8pt;border:1pt solid #94a3b8;vertical-align:top}',
			'.markdown-body th{font-weight:700;background:#e2e8f0;mso-shading:rgb(226,232,240)}',
			'.markdown-body tbody tr{background:#fff}',
			/* inline code — simple selector on purpose (Word ignores :not()) */
			'.markdown-body code{font-family:Consolas,"Courier New",monospace;font-size:9.5pt;color:#3f3f46;background:#f4f4f5;border:1pt solid #d4d4d8}',
			'.markdown-body pre{margin:.7em 0 1em;padding:10pt 12pt;background:#f4f4f5;border:1pt solid #cbd5e1;line-height:1.55;white-space:pre-wrap;word-wrap:break-word;text-align:left;direction:ltr}',
			'.markdown-body pre code{font-family:Consolas,"Courier New",monospace;font-size:9.5pt;color:#18181b;background:transparent;border:none}',
			/* neutralize dark prism token colors — Word file ships no prism theme */
			'.markdown-body .token{color:#18181b!important;background:transparent!important}',
			'.markdown-body .code-bidi{font-family:Vazirmatn,Tahoma,Arial,sans-serif}',
			'.markdown-body .mermaid-wrap{margin:0 0 1em;padding:10pt;border:1pt solid #cbd5e1;background:#f8fafc;text-align:center}',
			'.markdown-body .mermaid-wrap svg{max-width:100%;height:auto}',
			'.markdown-body .katex{font-size:1em}',
			'.markdown-body input{vertical-align:middle}'
		].join('');
	}

	function resolveWordUrl(url) {
		if (!url || url.charAt(0) === '#') return url;
		if (/^(data|blob|https?|file|ftp|mailto):/i.test(url)) return url;
		try {
			if (typeof location !== 'undefined' && location.href) return new URL(url, location.href).href;
		} catch (e) { /* keep original */ }
		return url;
	}

	/* Strip preview-only / interactive nodes and make resource URLs absolute so the
	   downloaded .doc renders away from the app (Word resolves relative URLs
	   against the local file, which would break images/links). */
	function sanitizeWordClone(root) {
		var i, j, nodes;
		nodes = root.querySelectorAll('script,style,button,.code-copy,.code-lang,.mermaid-toolbar,.preview-toc,.toc-toggle-btn');
		for (i = 0; i < nodes.length; i++) {
			if (nodes[i].parentNode) nodes[i].parentNode.removeChild(nodes[i]);
		}
		nodes = root.querySelectorAll('.preview-zoomable-img');
		for (i = 0; i < nodes.length; i++) {
			nodes[i].classList.remove('preview-zoomable-img');
			nodes[i].removeAttribute('data-lightbox-ready');
		}
		/* mermaid: drop zoom toolbar/viewport wrappers, keep the rendered svg */
		nodes = root.querySelectorAll('.mermaid-wrap');
		for (i = 0; i < nodes.length; i++) {
			var wrap = nodes[i];
			wrap.removeAttribute('data-mermaid-enhanced');
			wrap.removeAttribute('data-processed');
			var svg = wrap.querySelector('svg');
			if (svg) {
				wrap.innerHTML = '';
				wrap.appendChild(svg.cloneNode(true));
			} else {
				var stale = wrap.querySelectorAll('.mermaid-viewport,.mermaid-stage');
				for (j = 0; j < stale.length; j++) {
					var st = stale[j];
					while (st.firstChild) st.parentNode.insertBefore(st.firstChild, st);
					if (st.parentNode) st.parentNode.removeChild(st);
				}
			}
		}
		/* table-scroll wrapper only makes sense with app CSS overflow — unwrap it */
		nodes = root.querySelectorAll('.table-scroll');
		for (i = 0; i < nodes.length; i++) {
			var box = nodes[i];
			while (box.firstChild) box.parentNode.insertBefore(box.firstChild, box);
			if (box.parentNode) box.parentNode.removeChild(box);
		}
		nodes = root.querySelectorAll('img');
		for (i = 0; i < nodes.length; i++) {
			var img = nodes[i];
			try {
				var src = img.getAttribute('src');
				if (src) img.setAttribute('src', resolveWordUrl(src));
			} catch (e) { /* keep */ }
			img.removeAttribute('srcset');
			img.removeAttribute('sizes');
			img.removeAttribute('loading');
		}
		nodes = root.querySelectorAll('a');
		for (i = 0; i < nodes.length; i++) {
			try {
				var href = nodes[i].getAttribute('href');
				if (href && href.charAt(0) !== '#') nodes[i].setAttribute('href', resolveWordUrl(href));
			} catch (e) { /* keep */ }
		}
		nodes = root.querySelectorAll('[contenteditable],[draggable],[spellcheck]');
		for (i = 0; i < nodes.length; i++) {
			nodes[i].removeAttribute('contenteditable');
			nodes[i].removeAttribute('draggable');
			nodes[i].removeAttribute('spellcheck');
		}
		return root;
	}

	function buildWordDocument(title) {
		var root = sanitizeWordClone(prepareExportRoot());
		var dir = contentDir;
		var pageLang = (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'fa';
		var safeTitle = escapeHtml(title || 'Markdown Tools');
		return '<!DOCTYPE html>' +
			'<html xmlns:o="urn:schemas-microsoft-com:office:office" ' +
			'xmlns:w="urn:schemas-microsoft-com:office:word" ' +
			'xmlns="http://www.w3.org/TR/REC-html40" lang="' + pageLang + '" dir="' + dir + '">' +
			'<head><meta charset="utf-8">' +
			'<meta http-equiv="Content-Type" content="text/html; charset=utf-8">' +
			'<meta name="ProgId" content="Word.Document">' +
			'<meta name="Generator" content="Markdown Tools">' +
			'<title>' + safeTitle + '</title>' +
			'<style>' + wordStylesheet() + '</style>' +
			'<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View>' +
			'<w:DoNotHyphenateCaps/>' +
			'<w:Compatibility><w:BreakWrappedTables/><w:SnapToGridInCell/>' +
			'<w:WrapTextWithPunct/><w:UseAsianBreakRules/></w:Compatibility>' +
			'</w:WordDocument></xml><![endif]-->' +
			'</head><body><div class="WordSection1"><div class="markdown-body" dir="' + dir + '">' +
			root.innerHTML +
			'</div></div></body></html>';
	}

	function exportHeadAssets(needsPrism) {
		if (!needsPrism) return '';
		return '<link rel="stylesheet" href="' + PRISM_THEME_DARK + '">';
	}

	function exportBodyScripts(needsPrism, needsMermaid) {
		var parts = [];
		if (needsPrism) {
			parts.push('<script src="' + PRISM + 'prism.min.js"><\/script>');
			parts.push('<script src="' + PRISM + 'components/prism-markup.min.js"><\/script>');
			parts.push('<script src="' + PRISM + 'components/prism-clike.min.js"><\/script>');
			parts.push('<script src="' + PRISM + 'components/prism-markup-templating.min.js"><\/script>');
			parts.push('<script src="' + PRISM + 'plugins/autoloader/prism-autoloader.min.js"><\/script>');
			parts.push('<script>Prism.plugins.autoloader.languages_path="' + PRISM + 'components/";' +
				'document.querySelectorAll("pre.code-block code").forEach(function(el){try{Prism.highlightElement(el)}catch(e){}});<\/script>');
		}
		if (needsMermaid) {
			parts.push('<script src="' + VENDOR + 'mermaid/mermaid.min.js"><\/script>');
			parts.push('<script>mermaid.initialize({startOnLoad:false,theme:"default",securityLevel:"loose",fontFamily:"Vazirmatn, Tahoma, sans-serif"});' +
				'document.querySelectorAll("pre.mermaid:not([data-processed])").forEach(function(n){n.textContent=(n.textContent||"").replace(/\\\\\\|/g,"#124;");mermaid.run({nodes:[n]}).catch(function(){});});<\/script>');
		}
		return parts.join('');
	}

	function buildExportDocument(forPrint) {
		var root = prepareExportRoot();
		/* ponytail: PDF uses already-rendered tokens/SVG — skip CDN scripts so print isn't raced */
		var needsPrism = !forPrint && exportNeedsPrism(root);
		var needsMermaid = exportNeedsMermaid(root);

		return '<!doctype html><html lang="fa" dir="' + contentDir + '"><head>' +
			'<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
			'<title>Markdown Tools</title>' +
			exportHeadAssets(needsPrism) +
			'<style>' + exportStylesheet(forPrint) + '</style>' +
			'</head><body><article class="markdown-body">' + root.innerHTML + '</article>' +
			exportBodyScripts(needsPrism, needsMermaid) +
			'</body></html>';
	}

	function exportHtml() {
		var name = slugifyFilename(findDoc(docsState.activeId) && findDoc(docsState.activeId).title) + '.html';
		downloadFile(buildExportDocument(false), name, 'text/html');
	}

	function exportMarkdown() {
		var name = slugifyFilename(findDoc(docsState.activeId) && findDoc(docsState.activeId).title) + '.md';
		downloadFile($editor ? $editor.val() : '', name, 'text/markdown');
	}

	function whenPrintReady(win) {
		var doc = win.document;
		var fontsReady = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
		var images = Array.prototype.slice.call(doc.images || []);
		var imagesReady = Promise.all(images.map(function (img) {
			if (img.complete) return Promise.resolve();
			return new Promise(function (resolve) {
				img.onload = img.onerror = resolve;
			});
		}));
		return Promise.all([fontsReady, imagesReady]);
	}

	function exportPdf() {
		var html = buildExportDocument(true);
		var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
		var url = URL.createObjectURL(blob);
		var printWindow = window.open(url, '_blank');
		if (!printWindow) {
			URL.revokeObjectURL(url);
			window.alert('Allow pop-ups to export PDF.');
			return;
		}

		var printed = false;
		function cleanup() {
			try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
		}
		function doPrint() {
			if (printed) return;
			printed = true;
			try {
				printWindow.focus();
				printWindow.print();
			} catch (e) { /* ponytail: some browsers block print */ }
		}

		function start() {
			whenPrintReady(printWindow).then(function () {
				setTimeout(doPrint, 120);
			}).catch(function () {
				setTimeout(doPrint, 300);
			});
		}

		printWindow.addEventListener('afterprint', function () {
			cleanup();
			try { printWindow.close(); } catch (e) { /* ignore */ }
		});

		if (printWindow.document.readyState === 'complete') {
			start();
		} else {
			printWindow.addEventListener('load', start);
			setTimeout(start, 1500);
		}
	}

	/* html-to-image downscales when side × pixelRatio > 16384; browsers cap canvas ~32767px/side. */
	var HTML_TO_IMAGE_MAX_SIDE = 16384;
	var BROWSER_MAX_CANVAS_SIDE = 32767;

	function imageExportTargetPixelRatio() {
		return Math.min(3, Math.max(window.devicePixelRatio || 1, 2));
	}

	function imageExportTileCssHeight(pixelRatio) {
		return Math.floor(HTML_TO_IMAGE_MAX_SIDE / pixelRatio) - 32;
	}

	function imageExportSegmentCssHeight(pixelRatio) {
		return Math.floor(BROWSER_MAX_CANVAS_SIDE / pixelRatio) - 32;
	}

	function imageExportSliceCanvas(node, fullWidth, fullHeight, offsetY, sliceH, pixelRatio, bg) {
		/* translateY in html-to-image only renders for offset 0; shift children instead. */
		var wrap = document.createElement('div');
		wrap.setAttribute('data-rtlmd-export-slice', '1');
		wrap.style.cssText = 'position:relative;margin-top:-' + offsetY + 'px;width:100%;box-sizing:border-box;';
		var kids = Array.prototype.slice.call(node.childNodes);
		kids.forEach(function (child) {
			wrap.appendChild(child);
		});
		node.appendChild(wrap);
		node.style.height = sliceH + 'px';
		node.style.overflow = 'hidden';

		return window.htmlToImage.toCanvas(node, {
			width: fullWidth,
			height: sliceH,
			pixelRatio: pixelRatio,
			backgroundColor: bg,
			cacheBust: true,
			preferredFontFormat: 'woff2'
		}).then(function (canvas) {
			var inner = Array.prototype.slice.call(wrap.childNodes);
			inner.forEach(function (child) {
				node.appendChild(child);
			});
			wrap.remove();
			node.style.height = fullHeight + 'px';
			node.style.overflow = 'visible';
			return canvas;
		}, function (err) {
			try {
				if (wrap.parentNode === node) {
					var inner = Array.prototype.slice.call(wrap.childNodes);
					inner.forEach(function (child) {
						node.appendChild(child);
					});
					wrap.remove();
				}
				node.style.height = fullHeight + 'px';
				node.style.overflow = 'visible';
			} catch (e) { /* ignore restore errors */ }
			throw err;
		});
	}

	function imageExportSegmentCanvas(node, fullWidth, fullHeight, segmentY, segmentH, pixelRatio, bg) {
		var tileH = imageExportTileCssHeight(pixelRatio);
		var tiles = [];
		var y = 0;

		function captureNextTile() {
			if (y >= segmentH) {
				var outW = Math.ceil(fullWidth * pixelRatio);
				var outH = Math.ceil(segmentH * pixelRatio);
				var out = document.createElement('canvas');
				out.width = outW;
				out.height = outH;
				var ctx = out.getContext('2d');
				if (bg) {
					ctx.fillStyle = bg;
					ctx.fillRect(0, 0, outW, outH);
				}
				tiles.forEach(function (t) {
					ctx.drawImage(t.canvas, 0, Math.round(t.y * pixelRatio));
				});
				return Promise.resolve(out);
			}
			var h = Math.min(tileH, segmentH - y);
			var offsetY = segmentY + y;
			return imageExportSliceCanvas(node, fullWidth, fullHeight, offsetY, h, pixelRatio, bg).then(function (canvas) {
				tiles.push({ canvas: canvas, y: y, h: h });
				y += h;
				return captureNextTile();
			});
		}

		return captureNextTile();
	}

	function canvasToPngDataUrl(canvas) {
		var url = canvas.toDataURL('image/png');
		if (!url || url.length < 64 || url === 'data:,') {
			throw new Error('PNG encode failed');
		}
		return url;
	}

	function downloadDataUrlsSequential(items) {
		var i = 0;
		function next() {
			if (i >= items.length) return Promise.resolve();
			var item = items[i];
			i += 1;
			downloadDataUrl(item.dataUrl, item.filename);
			return new Promise(function (resolve) {
				setTimeout(resolve, 320);
			}).then(next);
		}
		return next();
	}

	function exportImagePngFiles(node, fullWidth, fullHeight, bg) {
		var pixelRatio = imageExportTargetPixelRatio();
		var segmentH = imageExportSegmentCssHeight(pixelRatio);
		var segments = [];
		var sy;
		for (sy = 0; sy < fullHeight; sy += segmentH) {
			segments.push({
				y: sy,
				h: Math.min(segmentH, fullHeight - sy)
			});
		}

		var base = slugifyFilename(findDoc(docsState.activeId) && findDoc(docsState.activeId).title);
		var outputs = [];
		var chain = Promise.resolve();

		segments.forEach(function (seg, idx) {
			chain = chain.then(function () {
				return imageExportSegmentCanvas(node, fullWidth, fullHeight, seg.y, seg.h, pixelRatio, bg).then(function (canvas) {
					var part = segments.length === 1
						? base + '.png'
						: base + '-part-' + String(idx + 1).padStart(2, '0') + '.png';
					outputs.push({ dataUrl: canvasToPngDataUrl(canvas), filename: part });
				});
			});
		});

		return chain.then(function () {
			return downloadDataUrlsSequential(outputs).then(function () {
				return segments.length;
			});
		});
	}

	function exportImage() {
		var node = document.getElementById('output');
		if (!node) return;

		var btn = document.querySelector('[data-export="image"]');
		if (btn) btn.disabled = true;

		var prev = {
			height: node.style.height,
			maxHeight: node.style.maxHeight,
			overflow: node.style.overflow
		};
		var fullWidth = Math.max(node.scrollWidth, node.clientWidth);
		var fullHeight = Math.max(node.scrollHeight, node.clientHeight);
		/* ponytail: expand scroll box so full content is captured, not just viewport */
		node.style.height = fullHeight + 'px';
		node.style.maxHeight = 'none';
		node.style.overflow = 'visible';

		var bg = window.getComputedStyle(node).backgroundColor || '#ffffff';

		var fontsReady = document.fonts && document.fonts.ready
			? document.fonts.ready
			: Promise.resolve();

		loadScriptOnce(
			VENDOR + 'html-to-image/html-to-image.js',
			'htmlToImage'
		).then(function () {
			if (!window.htmlToImage || !window.htmlToImage.toCanvas) {
				throw new Error('html-to-image unavailable');
			}
			return fontsReady.then(function () {
				return exportImagePngFiles(node, fullWidth, fullHeight, bg);
			});
		}).then(function (partCount) {
			if (partCount > 1) {
				window.alert(
					'سند بلند است؛ ' + partCount + ' تصویر PNG با کیفیت بالا دانلود شد (هر بخش حدود ' +
					Math.round(imageExportSegmentCssHeight(imageExportTargetPixelRatio()) / 1000) + ' هزار پیکسل).'
				);
			}
		}).catch(function () {
			window.alert('Image export failed. Try again.');
		}).then(function () {
			node.style.height = prev.height;
			node.style.maxHeight = prev.maxHeight;
			node.style.overflow = prev.overflow;
			if (btn) btn.disabled = false;
		});
	}

	function exportResult(format) {
		if (format === 'html') exportHtml();
		if (format === 'markdown') exportMarkdown();
		if (format === 'pdf') exportPdf();
		if (format === 'image') exportImage();
		if (format === 'docx' && typeof window.rtlmdExportDocx === 'function') {
			window.rtlmdExportDocx();
		}
	}

	function debounce(fn, ms) {
		var timer;
		return function () {
			clearTimeout(timer);
			timer = setTimeout(fn, ms);
		};
	}

	var scheduleSave = debounce(saveContent, 400);

	function onEditorChange() {
		var active = findDoc(docsState.activeId);
		if (active && active.pinned) {
			if ($editor && $editor.val() !== active.content) {
				$editor.val(active.content || '');
			}
			return;
		}
		if (!rafPending) {
			rafPending = true;
			requestAnimationFrame(function () {
				rafPending = false;
				renderPreview();
			});
		}
		scheduleSave();
		refreshActiveTitleUi();
	}

	function bindEditorEvents() {
		$editor = $('#textbox textarea');
		$editor.on('input', onEditorChange);
		$editor.on('compositionend', onEditorChange);
		$editor.on('keyup paste cut', onEditorChange);
		$editor.on('scroll', function () {
			onScrollSyncScroll(true);
		});
		$('#output').on('scroll', function () {
			onScrollSyncScroll(false);
		});
		$(window).on('resize', debounce(function () {
			if (scrollSyncOn) rebuildEditorLineYs();
		}, 150));
		$editor.on('keydown', function (e) {
			var active = findDoc(docsState.activeId);
			if (active && active.pinned) {
				if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) {
					/* ponytail: e.code is the physical key (layout-independent) — e.key
					   depends on the active keyboard layout (e.g. Persian) and would
					   silently fail to match, letting the browser's own shortcut fire. */
					var lockCode = e.code;
					if (lockCode === 'KeyB' || lockCode === 'KeyI' || lockCode === 'KeyK') {
						e.preventDefault();
					}
				}
				return;
			}
			if (isHalfSpaceEvent(e)) {
				e.preventDefault();
				insertHalfSpaceInTextarea($editor[0], onEditorChange);
				return;
			}
			if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
			var code = e.code;
			if (code === 'KeyB') {
				e.preventDefault();
				applyMdTool('bold');
			} else if (code === 'KeyI') {
				e.preventDefault();
				applyMdTool('italic');
			} else if (code === 'KeyK') {
				e.preventDefault();
				applyMdTool('link');
			}
		});
		bindMarkdownToolbar();
	}

	function loadInitialContent() {
		var existing = readDocsRaw();
		if (existing && existing.length) {
			ensureDocsBootstrapped();
			flushPendingExternalFiles();
			return;
		}

		var legacy = storageGet(STORAGE_KEY, null) || storageGet('content', null);
		if (legacy !== null && legacy !== '') {
			ensureDocsBootstrapped();
			flushPendingExternalFiles();
			return;
		}

		if (pendingExternalFiles.length) {
			ensureDocsBootstrapped('');
			flushPendingExternalFiles();
			return;
		}

		$.get(INIT_URL)
			.done(function (data) {
				ensureDocsBootstrapped(data);
				flushPendingExternalFiles();
			})
			.fail(function () {
				ensureDocsBootstrapped('# Markdown Tools\n\nStart writing…');
				flushPendingExternalFiles();
			});
	}

/* ===== src: app/js/src/core/90-boot.js ===== */
/* ── 90-boot.js ──
   Global shortcuts, PWA install, service worker, public api object, startup. */
	function installDesktopDialogs() {
		var desktop = window.rtlmdDesktop;
		if (!desktop || typeof desktop.nativePrompt !== 'function') return;
		window.prompt = function (message, defaultValue) {
			return desktop.nativePrompt(message, defaultValue);
		};
		window.confirm = function (message) {
			return desktop.nativeConfirm(message);
		};
		window.alert = function (message) {
			desktop.nativeAlert(message);
		};
	}

	function initUI() {
		installDesktopDialogs();
		migratePrefsOnce();
		initTheme();
		initDirection();
		initFontSize();
		initFontFamily();
		initFullview();
		initScrollSync();
		initSidebar();
		initMobileView();
		bindDocsUi();

		$('#dir-toggle').on('change', function () {
			applyDirection(this.checked ? 'rtl' : 'ltr');
		});

		$('#theme-toggle').on('change', function () {
			applyTheme(this.checked ? 'karnoweb' : 'karnoweb-dark');
		});

		$('#palette-select').on('change', function () {
			applyTheme(this.value);
		});

		$('#font-size-select').on('change', function () {
			applyFontSize(this.value);
		});

		$('#font-family-select').on('change', function () {
			applyFontFamily(this.value);
		});

		$('#fullview-toggle').on('change', function () {
			setFullview(this.checked);
		});

		$('#scroll-sync-toggle').on('change', function () {
			setScrollSync(this.checked);
		});

		$('[data-export]').on('click', function () {
			exportResult($(this).data('export'));
		});

		$(document).on('keydown', function (e) {
			/* ponytail: e.code (physical key, e.g. "KeyS") is layout-independent — e.key
			   depends on the active keyboard layout (Persian, Arabic, …) and can fail to
			   equal 's'/'o'/'n', silently skipping preventDefault() and letting the
			   browser's native Ctrl+S "Save Page" / Ctrl+O "Open File" dialog take over. */
			if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') {
				e.preventDefault();
				persistActiveFromEditor();
				saveActiveDocToDisk();
				return;
			}
			if ((e.ctrlKey || e.metaKey) && e.code === 'KeyO') {
				e.preventDefault();
				openMarkdownFromDisk();
				return;
			}
			if ((e.ctrlKey || e.metaKey) && e.code === 'KeyN' && !e.shiftKey) {
				e.preventDefault();
				if (!confirmLeaveIfDiskDirty()) return;
				createDoc('# New document\n\n');
				return;
			}
			if (e.key === 'Escape') {
				if (isFullview()) {
					setFullview(false);
				} else if (isMobile() &&
					!document.documentElement.classList.contains('sidebar-collapsed')) {
					setSidebarOpen(false);
				}
			}
		});

		if (/[?&]selfcheck=1(?:&|$)/.test(location.search)) {
			runDocsSelfCheck();
		}
	}

	function isDesktopShell() {
		return /Electron\//.test(navigator.userAgent);
	}

	function initPaneSplitter() {
		var KEY = 'rtlmd.editorPaneWidth';
		var ws = document.getElementById('editor');
		var pane = document.getElementById('textbox');
		var handle = document.getElementById('pane-splitter');
		if (!ws || !pane || !handle) return;

		function clamp(p) { return Math.min(80, Math.max(15, p)); }
		function apply(p) { pane.style.flex = '0 0 ' + p + '%'; }

		var saved = parseFloat(storageGet(KEY, ''));
		if (saved > 0) apply(clamp(saved));

		handle.addEventListener('pointerdown', function (e) {
			if (e.button !== 0) return;
			e.preventDefault();
			var rect = ws.getBoundingClientRect();
			var pct = null;
			handle.setPointerCapture(e.pointerId);
			document.body.classList.add('is-resizing-panes');
			function move(ev) {
				pct = clamp(((ev.clientX - rect.left) / rect.width) * 100);
				apply(pct);
			}
			function up() {
				handle.removeEventListener('pointermove', move);
				handle.removeEventListener('pointerup', up);
				handle.removeEventListener('pointercancel', up);
				document.body.classList.remove('is-resizing-panes');
				if (scrollSyncOn) refreshScrollMaps();
				if (pct !== null) storageSet(KEY, String(Math.round(pct * 10) / 10));
			}
			handle.addEventListener('pointermove', move);
			handle.addEventListener('pointerup', up);
			handle.addEventListener('pointercancel', up);
		});

		handle.addEventListener('dblclick', function () {
			pane.style.flex = '';
			storageSet(KEY, '');
		});
	}

	function registerServiceWorker() {
		if (isDesktopShell()) return;
		if (!('serviceWorker' in navigator)) return;
		window.addEventListener('load', function () {
			navigator.serviceWorker.register('sw.js').catch(function () {
				/* ponytail: SW needs http(s) — file:// and some hosts skip registration */
			});
		});
	}

	function buildRtlmdApi() {
		return {
			findDoc: findDoc,
			docsState: docsState,
			writeDocs: writeDocs,
			createDoc: createDoc,
			loadDocIntoEditor: loadDocIntoEditor,
			persistActiveFromEditor: persistActiveFromEditor,
			saveActiveDocToDisk: saveActiveDocToDisk,
			renderDocList: renderDocList,
			renderPreview: renderPreview,
			onEditorChange: onEditorChange,
			openMarkdownFromDisk: openMarkdownFromDisk,
			openExternalMarkdownFile: openExternalMarkdownFile,
			openDirectoryHandle: openDirectoryHandle,
			isActiveDocDiskDirty: isActiveDocDiskDirty,
			canWriteDocToDisk: canWriteDocToDisk,
			confirmLeaveIfDiskDirty: confirmLeaveIfDiskDirty,
			titleFromContent: titleFromContent,
			slugifyFilename: slugifyFilename,
			downloadFile: downloadFile,
			buildWordDocument: buildWordDocument,
			uid: uid,
			UNTITLED: UNTITLED,
			getEditor: function () { return $editor; },
			getContentDir: function () { return contentDir; },
			parseMarkdown: parseMarkdown,
			applyMdTool: applyMdTool
		};
	}

	$(document).ready(function () {
		bindEditorEvents();
		initUI();
		initDesktopBridge();
		if (typeof window.initRtlmdExtras === 'function') {
			window.initRtlmdExtras(buildRtlmdApi());
		}
		loadInitialContent();
		initPaneSplitter();
		registerServiceWorker();
	});

/* ===== src: app/js/src/extras/00-vars.js ===== */
/* ── 00-vars.js ──
   Shared module state (api handle) + localStorage keys. */

	var api = null;
	var LANG_KEY = 'rtlmd-lang';
	var SPELL_KEY = 'rtlmd-spellcheck';
	var AUTOSAVE_KEY = 'rtlmd-autosave-disk';
	var TOC_KEY = 'rtlmd-toc';
	var LINE_NUM_KEY = 'rtlmd-line-numbers';
	var MAX_SNAPSHOTS = 15;
	var mathPlaceholders = [];

/* ===== src: app/js/src/extras/10-i18n.js ===== */
/* ── 10-i18n.js ──
   en/fa string packs, lang()/t(), window.rtlmdT hook, document templates. */
	var STR = {
		en: {
			files: 'Files', editor: 'Editor', preview: 'Preview', editTab: 'Edit',
			searchDocs: 'Search documents…', openFolder: 'Open folder', backupExport: 'Export backup',
			backupImport: 'Import backup', newFromTemplate: 'New from template', settings: 'Settings',
			find: 'Find', replace: 'Replace', findNext: 'Next', findPrev: 'Previous', replaceOne: 'Replace',
			replaceAll: 'Replace all', close: 'Close', toc: 'Contents', wordCount: 'words',
			allGroups: 'All', addGroup: 'New group', groupNamePrompt: 'Group name:',
			deleteGroup: 'Delete group', deleteGroupConfirm: 'Delete group "{name}"? Documents stay.',
			assignGroup: 'Move to group', assignGroupPrompt: 'Move to group (0 = none):',
			noGroup: 'No group', noGroups: 'Create a group first.',
			closeFolder: 'Close folder', closeFolderConfirm: 'Close folder "{name}"? Open documents stay.',
			folderScanning: 'Reading folder…', folderNoFiles: 'No Markdown files in this folder.',
			folderNeedsPermission: 'Folder permission expired. Open the folder again.',
			folderOpenFailed: 'Could not open that file.',
			readMark: 'Continue from here', readMarkClear: 'Clear continue mark',
			readMarkJump: 'Jump to continue mark', copyCode: 'Copy code',
			charCount: 'chars', readTime: 'min read', readTimeShort: 'm',
			unsavedDiskLeave: 'This file has unsaved changes on disk. Leave anyway?',
			saveHint: 'Save to disk (Ctrl+S). A restore point is saved automatically.',
			dirToRtl: 'Switch to right-to-left (RTL)', dirToLtr: 'Switch to left-to-right (LTR)',
			restoreSnapshot: 'Restore snapshot', spellcheck: 'Spellcheck',
			autosaveDisk: 'Autosave to disk (linked files)', lineNumbers: 'Line numbers', language: 'Language',
			langEn: 'English', langFa: 'Persian', templateBlank: 'Blank', templateNote: 'Note',
			templateMeeting: 'Meeting', templateReadme: 'README', templateReport: 'Report',
			noSnapshots: 'No snapshots yet.', snapshotSaved: 'Snapshot saved.',
			restoreHint: 'Roll back to a previous version (from save history). Pick from the list.',
			snapshotLocked: 'This document is locked — unlock it to take a snapshot.',
			duplicate: 'Duplicate', openFile: 'Open file', newDoc: 'New document', save: 'Save',
			more: 'More', export: 'Export', templates: 'Templates', templateNew: 'New template',
			templateNamePrompt: 'Template name:', scrollSync: 'Scroll sync',
			deleteUnlocked: 'Delete all except locked',
			deleteUnlockedConfirm: 'Delete {n} unlocked documents? Locked documents stay.',
			lockDoc: 'Lock', unlockDoc: 'Unlock', renameDoc: 'Rename', deleteDoc: 'Delete',
			exportDocx: 'Word (.docx)', frontMatter: 'Metadata',
			wordExportFailed: 'Word export failed. Please try again.',
			storageFullWarning: 'Browser storage is full — this change was NOT saved. Delete old documents or large pasted images, or export a backup, then try again.'
		},
		fa: {
			files: 'فایل‌ها', editor: 'ویرایشگر', preview: 'پیش‌نمایش', editTab: 'ویرایش',
			searchDocs: 'جستجو در اسناد…', openFolder: 'باز کردن پوشه', backupExport: 'خروجی پشتیبان',
			backupImport: 'ورود پشتیبان', newFromTemplate: 'سند از قالب', settings: 'تنظیمات',
			find: 'جستجو', replace: 'جایگزینی', findNext: 'بعدی', findPrev: 'قبلی', replaceOne: 'جایگزین',
			replaceAll: 'همه', close: 'بستن', toc: 'فهرست', wordCount: 'کلمه',
			allGroups: 'همه', addGroup: 'گروه جدید', groupNamePrompt: 'نام گروه:',
			deleteGroup: 'حذف گروه', deleteGroupConfirm: 'گروه «{name}» حذف شود؟ سندها می‌مانند.',
			assignGroup: 'انتقال به گروه', assignGroupPrompt: 'انتقال به گروه (۰ = بدون گروه):',
			noGroup: 'بدون گروه', noGroups: 'اول یک گروه بسازید.',
			closeFolder: 'بستن پوشه', closeFolderConfirm: 'پوشه «{name}» بسته شود؟ سندهای باز می‌مانند.',
			folderScanning: 'در حال خواندن پوشه…', folderNoFiles: 'فایل مارک‌داونی در این پوشه نیست.',
			folderNeedsPermission: 'اجازهٔ پوشه منقضی شده. پوشه را دوباره باز کنید.',
			folderOpenFailed: 'باز کردن این فایل نشد.',
			readMark: 'ادامه از اینجا', readMarkClear: 'برداشتن علامت ادامه',
			readMarkJump: 'برو به علامت ادامه', copyCode: 'کپی کد',
			charCount: 'کاراکتر', readTime: 'دقیقه مطالعه', readTimeShort: 'د',
			unsavedDiskLeave: 'تغییرات ذخیره‌نشده روی دیسک دارید. خارج شوید؟',
			saveHint: 'ذخیره روی دیسک (Ctrl+S). نسخهٔ بازیابی خودکار گرفته می‌شود.',
			dirToRtl: 'راست‌به‌چپ (RTL)', dirToLtr: 'چپ‌به‌راست (LTR)',
			restoreSnapshot: 'بازیابی نسخه', spellcheck: 'املاء',
			autosaveDisk: 'ذخیره خودکار روی دیسک', lineNumbers: 'شماره خط', language: 'زبان',
			langEn: 'English', langFa: 'فارسی', templateBlank: 'خالی', templateNote: 'یادداشت',
			templateMeeting: 'جلسه', templateReadme: 'README', templateReport: 'گزارش',
			noSnapshots: 'نسخه‌ای نیست.', snapshotSaved: 'نسخه ذخیره شد.',
			restoreHint: 'برگشت به نسخهٔ قبلی (تاریخچهٔ ذخیره). از فهرست انتخاب کنید.',
			snapshotLocked: 'این سند قفل است — برای گرفتن نسخه ابتدا قفل را باز کنید.',
			duplicate: 'کپی', openFile: 'باز کردن فایل', newDoc: 'سند جدید', save: 'ذخیره',
			more: 'بیشتر', export: 'خروجی', templates: 'قالب‌ها', templateNew: 'قالب جدید',
			templateNamePrompt: 'نام قالب:', scrollSync: 'همگام‌سازی اسکرول',
			deleteUnlocked: 'حذف همه به‌جز قفل‌شده‌ها',
			deleteUnlockedConfirm: '{n} سند قفل‌نشده حذف شود؟ سندهای قفل‌شده می‌مانند.',
			lockDoc: 'قفل', unlockDoc: 'باز کردن قفل', renameDoc: 'تغییر نام', deleteDoc: 'حذف',
			exportDocx: 'Word (.docx)', frontMatter: 'متادیتا',
			wordExportFailed: 'خروجی Word ناموفق بود. لطفاً دوباره تلاش کنید.',
			storageFullWarning: 'فضای ذخیره‌سازی مرورگر پر است — این تغییر ذخیره نشد. چند سند قدیمی یا تصویر بزرگ چسبانده‌شده را حذف کنید یا یک پشتیبان خروجی بگیرید و دوباره تلاش کنید.'
		}
	};

	function lang() {
		return storageGet(LANG_KEY, 'fa') === 'en' ? 'en' : 'fa';
	}

	function t(key) {
		var pack = STR[lang()] || STR.en;
		return pack[key] || STR.en[key] || key;
	}

	window.rtlmdT = t;

	var TEMPLATES = {
		blank: '# New document\n\n',
		note: '# یادداشت\n\n- \n\n',
		meeting: '# جلسه\n\n**تاریخ:** \n\n**حاضرین:** \n\n## دستور\n\n1. \n\n## تصمیمات\n\n- \n',
		readme: '# Project\n\n## Overview\n\n## Install\n\n```bash\n\n```\n',
		report: '# گزارش\n\n## خلاصه\n\n## جزئیات\n\n## نتیجه\n\n'
	};

/* ===== src: app/js/src/extras/20-math-markdown.js ===== */
/* ── 20-math-markdown.js ──
   Front-matter split, KaTeX math placeholders, pre/postprocess hooks. */
	function splitFrontMatter(src) {
		var text = String(src || '');
		if (!/^---\r?\n/.test(text)) return { meta: null, body: text };
		var m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
		if (!m) return { meta: null, body: text };
		return { meta: m[1], body: text.slice(m[0].length) };
	}

	function parseSimpleYaml(yaml) {
		var out = {};
		String(yaml || '').split(/\r?\n/).forEach(function (line) {
			var p = line.match(/^\s*([A-Za-z0-9_-]+)\s*:\s*(.+?)\s*$/);
			if (p) out[p[1]] = p[2].replace(/^["']|["']$/g, '');
		});
		return out;
	}

	/* Markers use a plain div/span with a data attribute (not an HTML comment) because
	   the render pipeline now runs everything through DOMPurify before this postprocess
	   step — and sanitizers strip HTML comments outright (a long-standing IE/mXSS attack
	   vector), which would silently swallow every math placeholder. */
	function mathPlaceholderTag(display) {
		return display ? 'div' : 'span';
	}

	/* Pre-existing bug (not introduced by the DOMPurify change, just surfaced by it):
	   the $/$$ math scanner below runs on the *raw* markdown text, before `marked` has
	   any concept of code spans/fences. So a literal `$$E=mc^2$$` written inside
	   backticks — to *show* KaTeX syntax as code, exactly like explaining this feature —
	   got treated as real math. That splices an HTML placeholder tag into the middle of
	   a backtick span, which corrupts the span for marked's inline lexer and can swallow
	   most of the remaining document into one broken <code> run (the "half the content
	   disappeared" symptom). Fenced code blocks and inline code spans must never be
	   scanned for math, so they're protected (swapped for opaque tokens) first and
	   restored verbatim afterward. */
	function protectCodeRegions(text, regex, store) {
		return text.replace(regex, function (match) {
			var i = store.length;
			store.push(match);
			return '\u0000CODE' + i + '\u0000';
		});
	}

	function restoreCodeRegions(text, store) {
		if (!store.length) return text;
		return text.replace(/\u0000CODE(\d+)\u0000/g, function (_, idx) {
			var raw = store[Number(idx)];
			return raw === undefined ? '' : raw;
		});
	}

	var FENCE_RE = /(^|\n)[ \t]{0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?\n[ \t]{0,3}\2[ \t]*(?=\n|$)/g;
	var INLINE_CODE_RE = /(`+)[\s\S]*?\1/g;

	/* Word-boundary test for `**bold**` finishing (below): any letter/number
	   in any script, plus underscore. Intraword runs like 2**3**4 stay literal. */
	function isStrongWordChar(ch) {
		return !!ch && /[\p{L}\p{N}_]/u.test(ch);
	}

	/* Matches one `**...**` span on the code-PROTECTED source, where inline code
	   and fences are opaque  tokens (they contain no asterisks, so spans
	   never open or close inside code). Content may hold code tokens, single
	   newlines and any non-`*` chars — but no blank line and no nested `*`. */
	var STRONG_SPAN_RE = /\*\*((?:[^*\n]|\n(?!\n)|[^\0]*\0)+?)\*\*/g;

	function strongSpanHasMultilineCode(inner, codeStore) {
		var m;
		var re = /CODE(\d+)/g;
		while ((m = re.exec(inner))) {
			var raw = codeStore[Number(m[1])];
			if (raw !== undefined && raw.indexOf('\n') !== -1) return true;
		}
		return false;
	}

	/* Convert the `**bold**` spans that marked's own tokenizer leaves literal
	   (e.g. a closer preceded by `)` and followed by `،`) into real <strong>,
	   eagerly, so preview and Word agree. The inner markdown is parsed with the
	   real marked pipeline and flows through the normal DOMPurify pass with
	   everything else — no second sanitizer needed.
	   Rejected (left for marked, i.e. today's behavior): native `***a***`,
	   `**a *b* c**`, spans nested inside a rejected outer (the scan re-tries
	   from just past the rejected opener, so inner pairs still convert),
	   intraword 2**3**4, escaped \**, spans across blank lines, and spans
	   swallowing multiline code. */
	function convertLiteralStrong(body, codeStore) {
		if (typeof marked === 'undefined' || typeof marked.parseInline !== 'function') return body;
		if (body.indexOf('**') === -1) return body;
		var out = '';
		var pos = 0;
		var m;
		STRONG_SPAN_RE.lastIndex = 0;
		while ((m = STRONG_SPAN_RE.exec(body))) {
			if (m.index < pos) continue;
			var inner = m[1];
			var before = m.index > 0 ? body.charAt(m.index - 1) : '';
			var afterIdx = m.index + m[0].length;
			var after = afterIdx < body.length ? body.charAt(afterIdx) : '';
			var ok = before !== '*' && after !== '*' && before !== '\\' &&
				!isStrongWordChar(before) && !isStrongWordChar(after) &&
				!strongSpanHasMultilineCode(inner, codeStore);
			if (!ok) {
				STRONG_SPAN_RE.lastIndex = m.index + 2;
				continue;
			}
			out += body.slice(pos, m.index);
			out += '<strong>' + marked.parseInline(restoreCodeRegions(inner, codeStore)) + '</strong>';
			pos = afterIdx;
			STRONG_SPAN_RE.lastIndex = pos;
		}
		return out + body.slice(pos);
	}

	/* Wrap unfenced Mermaid diagrams (e.g. when a user copies raw `flowchart TD ...`
	   from ChatGPT's diagram Code tab without ```mermaid fences) into fenced blocks
	   before marked lexes them, preventing 4-space indented lines inside `subgraph`
	   from being split into indented code blocks. */
	function wrapBareMermaidBlocks(body) {
		if (!BARE_MERMAID_HEADER_RE.test(body)) return body;
		if (isBareMermaidBlock(body)) {
			return '```mermaid\n' + body.trim() + '\n```\n';
		}
		var chunks = body.split(/\n{2,}/);
		var out = [];
		var i = 0;
		while (i < chunks.length) {
			if (BARE_MERMAID_HEADER_RE.test(chunks[i])) {
				var diagramLines = [chunks[i]];
				var j = i + 1;
				while (j < chunks.length) {
					var next = chunks[j];
					var nextTrim = next.trim();
					if (!nextTrim) { j++; continue; }
					if (/^(?:#{1,6}\s|[-*+]\s|\d+\.\s|>\s|\|.*\||---+$|\u0000CODE)/.test(nextTrim)) break;
					if (/^(?:[ \t]+|[A-Za-z0-9_]+(?:\s*-->|\s*---|\s*-\.-|\s*==>|\s*[\[\(\{])|subgraph\b|end\b|direction\b|style\b|classDef\b|class\b|click\b|linkStyle\b|%%)/.test(next)) {
						diagramLines.push(next);
						j++;
					} else {
						break;
					}
				}
				var candidate = diagramLines.join('\n\n');
				if (isBareMermaidBlock(candidate)) {
					out.push('```mermaid\n' + candidate.trim() + '\n```');
					i = j;
					continue;
				}
			}
			out.push(chunks[i]);
			i++;
		}
		return out.join('\n\n');
	}

	function preprocessMarkdown(src) {
		mathPlaceholders = [];
		var parts = splitFrontMatter(src);
		var body = parts.body;

		/* Order matters: extract whole fenced blocks first so the inline-code regex
		   below never runs its backtick matching across (or inside) a fence's content. */
		var codeStore = [];
		body = protectCodeRegions(body, FENCE_RE, codeStore);
		body = wrapBareMermaidBlocks(body);
		body = protectCodeRegions(body, FENCE_RE, codeStore);
		body = protectCodeRegions(body, INLINE_CODE_RE, codeStore);

		body = body.replace(/\$\$([\s\S]+?)\$\$/g, function (_, tex) {
			var i = mathPlaceholders.length;
			mathPlaceholders.push({ display: true, tex: tex.trim() });
			return '\n\n<div class="rtlmd-math-ph" data-math-index="' + i + '"></div>\n\n';
		});

		body = body.replace(/(^|[^\\])\$([^\$\n]+?)\$/g, function (m, pre, tex) {
			var i = mathPlaceholders.length;
			mathPlaceholders.push({ display: false, tex: tex.trim() });
			return pre + '<span class="rtlmd-math-ph" data-math-index="' + i + '"></span>';
		});

		/* Finish `**bold**` spans marked leaves literal (code is still protected
		   above, math placeholders are already extracted, so neither is harmed). */
		body = convertLiteralStrong(body, codeStore);

		/* Put the protected code back exactly as written — never math-processed. */
		body = restoreCodeRegions(body, codeStore);

		if (parts.meta) {
			window.__rtlmdFrontMatter = parseSimpleYaml(parts.meta);
		} else {
			window.__rtlmdFrontMatter = null;
		}
		return body;
	}

	function renderKatex(tex, display) {
		if (typeof katex === 'undefined') {
			return '<code>' + tex.replace(/</g, '&lt;') + '</code>';
		}
		try {
			return katex.renderToString(tex, {
				displayMode: !!display,
				throwOnError: false,
				output: 'html'
			});
		} catch (e) {
			return '<code>' + tex.replace(/</g, '&lt;') + '</code>';
		}
	}

	function postprocessMarkdownHtml(html) {
		if (!mathPlaceholders.length) return html;
		/* DOM-based replacement (not string/regex matching) so this stays correct no
		   matter how the sanitizer reorders/re-serializes the placeholder's attributes. */
		var wrap = document.createElement('div');
		wrap.innerHTML = html;
		var placeholders = wrap.querySelectorAll('.rtlmd-math-ph');
		placeholders.forEach(function (el) {
			var idx = Number(el.getAttribute('data-math-index'));
			var item = mathPlaceholders[idx];
			if (!item) {
				el.remove();
				return;
			}
			var replacement = document.createElement(mathPlaceholderTag(item.display));
			replacement.className = item.display ? 'math-block' : 'math-inline';
			replacement.setAttribute('dir', 'ltr');
			replacement.innerHTML = renderKatex(item.tex, item.display);
			el.replaceWith(replacement);
		});
		return wrap.innerHTML;
	}

	window.rtlmdPreprocessMarkdown = preprocessMarkdown;
	window.rtlmdPostprocessMarkdownHtml = postprocessMarkdownHtml;

/* ===== src: app/js/src/extras/30-content-widgets.js ===== */
/* ── 30-content-widgets.js ──
   i18n apply, word count, TOC build/toggle, front-matter banner. */
	function applyI18n() {
		document.querySelectorAll('[data-i18n]').forEach(function (el) {
			var key = el.getAttribute('data-i18n');
			if (key) el.textContent = t(key);
		});
		document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
			var key = el.getAttribute('data-i18n-placeholder');
			if (key) el.setAttribute('placeholder', t(key));
		});
		document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
			var key = el.getAttribute('data-i18n-title');
			if (key) el.setAttribute('title', t(key));
		});
		document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
			var key = el.getAttribute('data-i18n-aria');
			if (key) el.setAttribute('aria-label', t(key));
		});
		document.documentElement.lang = lang();
		if (typeof applyDirection === 'function') {
			applyDirection(storageGet(DIR_KEY, 'ltr'), true);
		}
	}

	function countStats(text) {
		var s = String(text || '');
		var chars = s.length;
		var words = (s.trim().match(/[^\s]+/g) || []).length;
		var mins = Math.max(1, Math.ceil(words / 200));
		return { words: words, chars: chars, mins: mins };
	}

	function updateWordCount() {
		var el = document.getElementById('editor-stats');
		if (!el || !api) return;
		var ed = api.getEditor();
		var text = ed && ed.length ? ed.val() : '';
		var st = countStats(text);
		el.textContent = st.words + 'w · ' + st.chars + 'c · ~' + st.mins + t('readTimeShort');
	}

	function tocEnabledInSettings() {
		return storageGet(TOC_KEY, '1') !== '0';
	}

	function syncTocVisibility() {
		var nav = document.getElementById('preview-toc');
		if (!nav) return;
		var toggleBtn = document.getElementById('toc-toggle');
		var full = document.body.classList.contains('fullview');
		var hasList = !!nav.querySelector('.toc-list');
		var show = full && tocEnabledInSettings() && hasList;
		nav.classList.toggle('hidden', !show);
		if (toggleBtn) {
			var canToggle = full && hasList;
			toggleBtn.classList.toggle('hidden', !canToggle);
			toggleBtn.classList.toggle('is-active', show);
			toggleBtn.setAttribute('aria-pressed', show ? 'true' : 'false');
		}
	}

	function buildTocFromHtml() {
		var out = document.getElementById('output');
		var nav = document.getElementById('preview-toc');
		if (!out || !nav) return;
		var heading = nav.querySelector('.toc-heading');
		nav.innerHTML = '';
		if (heading) nav.appendChild(heading);
		var heads = out.querySelectorAll('h1,h2,h3,h4');
		if (!heads.length) {
			syncTocVisibility();
			return;
		}
		var ul = document.createElement('ul');
		ul.className = 'toc-list';
		heads.forEach(function (h, i) {
			if (!h.id) h.id = 'rtlmd-h-' + i;
			var li = document.createElement('li');
			li.className = 'toc-l' + h.tagName.slice(1);
			var a = document.createElement('a');
			a.href = '#' + h.id;
			a.textContent = h.getAttribute('data-read-label') || h.textContent;
			if (h.classList.contains('is-read-mark')) li.classList.add('is-read-mark');
			a.addEventListener('click', function (e) {
				e.preventDefault();
				h.scrollIntoView({ behavior: 'smooth', block: 'start' });
			});
			li.appendChild(a);
			ul.appendChild(li);
		});
		nav.appendChild(ul);
		syncTocVisibility();
	}

	window.rtlmdOnFullviewChange = function () {
		syncTocVisibility();
	};

	function closeToc() {
		storageSet(TOC_KEY, '0');
		syncTocVisibility();
	}

	function toggleToc() {
		storageSet(TOC_KEY, tocEnabledInSettings() ? '0' : '1');
		syncTocVisibility();
	}

	function renderFrontMatterBanner() {
		var host = document.getElementById('front-matter-banner');
		if (!host) return;
		var fm = window.__rtlmdFrontMatter;
		if (!fm || !Object.keys(fm).length) {
			host.classList.add('hidden');
			host.innerHTML = '';
			return;
		}
		host.classList.remove('hidden');
		var rows = Object.keys(fm).map(function (k) {
			return '<tr><th>' + k + '</th><td>' + String(fm[k]).replace(/</g, '&lt;') + '</td></tr>';
		}).join('');
		host.innerHTML = '<div class="fm-title">' + t('frontMatter') + '</div><table><tbody>' + rows + '</tbody></table>';
	}

/* ===== src: app/js/src/extras/35-read-mark.js ===== */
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

/* ===== src: app/js/src/extras/40-find-images.js ===== */
/* ── 40-find-images.js ──
   Doc-list search filter, image paste/drop, find & replace panel. */
	function filterDocList(query) {
		var q = String(query || '').trim().toLowerCase();
		document.querySelectorAll('#doc-list .doc-item').forEach(function (li) {
			var id = li.getAttribute('data-id');
			var doc = api && id ? api.findDoc(id) : null;
			var title = (li.querySelector('.doc-title') || {}).textContent || '';
			var show = !q || title.toLowerCase().indexOf(q) !== -1 ||
				(doc && (doc.content || '').toLowerCase().indexOf(q) !== -1);
			li.classList.toggle('hidden-by-search', !show);
		});
	}

	window.rtlmdFilterDocList = filterDocList;

	function insertImageMarkdown(dataUrl, alt) {
		if (!api) return;
		var ed = api.getEditor();
		if (!ed || !ed.length) return;
		var el = ed[0];
		var md = '\n\n![' + (alt || 'image') + '](' + dataUrl + ')\n\n';
		var start = el.selectionStart;
		var val = el.value;
		el.value = val.slice(0, start) + md + val.slice(el.selectionEnd);
		el.focus();
		el.selectionStart = el.selectionEnd = start + md.length;
		api.onEditorChange();
	}

	function readFileAsDataUrl(file) {
		return new Promise(function (resolve, reject) {
			var reader = new FileReader();
			reader.onload = function () { resolve(reader.result); };
			reader.onerror = reject;
			reader.readAsDataURL(file);
		});
	}

	function bindImagePasteDrop() {
		var box = document.getElementById('textbox');
		if (!box) return;
		box.addEventListener('paste', function (e) {
			var items = e.clipboardData && e.clipboardData.items;
			if (!items) return;
			for (var i = 0; i < items.length; i++) {
				if (items[i].type.indexOf('image') === 0) {
					var file = items[i].getAsFile();
					if (!file) continue;
					e.preventDefault();
					readFileAsDataUrl(file).then(function (url) {
						insertImageMarkdown(url, 'pasted-image');
					});
					return;
				}
			}
		});
		box.addEventListener('dragover', function (e) {
			if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') !== -1) {
				e.preventDefault();
			}
		});
		box.addEventListener('drop', function (e) {
			var files = e.dataTransfer && e.dataTransfer.files;
			if (!files || !files.length) return;
			var file = files[0];
			if (!file.type || file.type.indexOf('image') !== 0) return;
			e.preventDefault();
			readFileAsDataUrl(file).then(function (url) {
				insertImageMarkdown(url, file.name || 'image');
			});
		});
	}

	var findState = { idx: 0 };

	function getFindMatches(text, needle, caseSensitive) {
		if (!needle) return [];
		var src = String(text || '');
		var hay = caseSensitive ? src : src.toLowerCase();
		var n = caseSensitive ? needle : needle.toLowerCase();
		var out = [];
		var pos = 0;
		while (pos <= hay.length) {
			var at = hay.indexOf(n, pos);
			if (at === -1) break;
			out.push({ start: at, end: at + needle.length });
			pos = at + (needle.length || 1);
		}
		return out;
	}

	function clearFindMarks(root) {
		if (!root) return;
		var marks = root.querySelectorAll('mark.find-hit');
		for (var i = marks.length - 1; i >= 0; i--) {
			var m = marks[i];
			var parent = m.parentNode;
			if (!parent) continue;
			while (m.firstChild) parent.insertBefore(m.firstChild, m);
			parent.removeChild(m);
		}
		if (root.normalize) root.normalize();
	}

	function wrapMatchesInNode(node, needle, caseSensitive) {
		var text = node.nodeValue;
		if (!text || !needle) return;
		var hay = caseSensitive ? text : text.toLowerCase();
		var n = caseSensitive ? needle : needle.toLowerCase();
		var starts = [];
		var pos = 0;
		while (pos <= hay.length) {
			var at = hay.indexOf(n, pos);
			if (at === -1) break;
			starts.push(at);
			pos = at + n.length;
		}
		if (!starts.length) return;
		var current = node;
		for (var i = starts.length - 1; i >= 0; i--) {
			var right = current.splitText(starts[i]);
			if (right.nodeValue.length > needle.length) right.splitText(needle.length);
			var mark = document.createElement('mark');
			mark.className = 'find-hit';
			right.parentNode.insertBefore(mark, right);
			mark.appendChild(right);
		}
	}

	function paintFindMarks(needle, caseSensitive) {
		var out = document.getElementById('output');
		if (!out) return [];
		clearFindMarks(out);
		if (!needle) return [];
		var walker = document.createTreeWalker(out, NodeFilter.SHOW_TEXT, {
			acceptNode: function (node) {
				if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
				var p = node.parentElement;
				if (!p || p.closest('script,style,button,svg,.katex,.code-copy,.code-lang,.read-mark-btn')) {
					return NodeFilter.FILTER_REJECT;
				}
				return NodeFilter.FILTER_ACCEPT;
			}
		});
		var nodes = [];
		var textNode;
		while ((textNode = walker.nextNode())) nodes.push(textNode);
		nodes.forEach(function (node) {
			wrapMatchesInNode(node, needle, caseSensitive);
		});
		return out.querySelectorAll('mark.find-hit');
	}

	function editorFindVisible() {
		var box = document.getElementById('textbox');
		if (!box) return false;
		return getComputedStyle(box).display !== 'none';
	}

	function syncEditorFind(needle, caseSensitive, idx) {
		if (!api || !editorFindVisible()) return;
		var ed = api.getEditor();
		if (!ed || !ed.length) return;
		var el = ed[0];
		var matches = getFindMatches(el.value, needle, caseSensitive);
		if (!matches.length) return;
		var m = matches[Math.min(idx, matches.length - 1)];
		el.setSelectionRange(m.start, m.end);
		var lineH = parseFloat(getComputedStyle(el).lineHeight) || 20;
		el.scrollTop = Math.max(0, (el.value.slice(0, m.start).split('\n').length - 3) * lineH);
	}

	function setFindCount(current, total) {
		var el = document.getElementById('find-count');
		if (!el) return;
		if (total > 0) el.textContent = current + '/' + total;
		else if (total === 0) el.textContent = '0';
		else el.textContent = '';
	}

	function applyFind(direction) {
		if (!api) return;
		var needle = (document.getElementById('find-input') || {}).value || '';
		var caseBox = document.getElementById('find-case');
		var caseSensitive = !!(caseBox && caseBox.checked);
		var marks = paintFindMarks(needle, caseSensitive);
		var count = marks.length;
		if (!needle) {
			findState.idx = 0;
			setFindCount(0, -1);
			return;
		}
		if (!count) {
			findState.idx = 0;
			setFindCount(0, 0);
			return;
		}
		if (direction === 'next') findState.idx = (findState.idx + 1) % count;
		else if (direction === 'prev') findState.idx = (findState.idx - 1 + count) % count;
		else if (findState.idx >= count) findState.idx = 0;
		for (var i = 0; i < marks.length; i++) {
			marks[i].classList.toggle('is-current', i === findState.idx);
		}
		if (marks[findState.idx] && marks[findState.idx].scrollIntoView) {
			marks[findState.idx].scrollIntoView({ block: 'center', inline: 'nearest' });
		}
		setFindCount(findState.idx + 1, count);
		syncEditorFind(needle, caseSensitive, findState.idx);
	}

	function runFind(direction) {
		applyFind(direction === 'prev' ? 'prev' : 'next');
	}

	window.rtlmdRefreshFind = function () {
		var panel = document.getElementById('find-panel');
		if (!panel || panel.classList.contains('hidden')) return;
		var needle = (document.getElementById('find-input') || {}).value || '';
		if (!needle) return;
		applyFind('same');
	};

	function runReplace(all) {
		if (!api || !editorFindVisible()) return;
		var ed = api.getEditor();
		if (!ed || !ed.length) return;
		var el = ed[0];
		var needle = (document.getElementById('find-input') || {}).value || '';
		var repl = (document.getElementById('replace-input') || {}).value || '';
		if (!needle) return;
		var caseBox = document.getElementById('find-case');
		var val = el.value;
		if (all) {
			var re = new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), caseBox && caseBox.checked ? 'g' : 'gi');
			el.value = val.replace(re, repl);
		} else {
			var start = el.selectionStart;
			var end = el.selectionEnd;
			var slice = val.slice(start, end);
			var matches = caseBox && caseBox.checked ? slice === needle : slice.toLowerCase() === needle.toLowerCase();
			if (matches) {
				el.value = val.slice(0, start) + repl + val.slice(end);
				el.setSelectionRange(start, start + repl.length);
			} else {
				runFind('next');
				return;
			}
		}
		api.onEditorChange();
	}

	function toggleFindPanel(show) {
		var panel = document.getElementById('find-panel');
		if (!panel) return;
		panel.classList.toggle('hidden', show === false);
		if (show !== false) {
			panel.classList.remove('hidden');
			var input = document.getElementById('find-input');
			if (input) {
				input.focus();
				if (typeof input.select === 'function') input.select();
			}
			applyFind('same');
		} else {
			clearFindMarks(document.getElementById('output'));
			setFindCount(0, -1);
		}
	}

/* ===== src: app/js/src/extras/45-live-edit.js ===== */
/* ── 45-live-edit.js ──
   Optional "Live" view mode: the rendered preview is edited in place.
   The Markdown textarea stays the single source of truth. Every top-level preview
   block is mapped to its source range [data-src-start, data-src-end); only blocks the
   user actually types in are converted back (HTML → Markdown via Turndown) and spliced
   into that range, so untouched parts of the document are never rewritten.
   Blocks that cannot round-trip safely (code, tables, math, mermaid, images, raw HTML)
   are edited as source through a small textarea (double-click). */
	var VIEW_MODE_KEY = 'rtlmd-view-mode';
	var LIVE_TURNDOWN_SRC = 'assets/vendor/turndown/turndown.min.js';
	var LIVE_PLACEHOLDER = '&nbsp;';
	var LIVE_EDITABLE_TAGS = { P: 1, H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, UL: 1, OL: 1, BLOCKQUOTE: 1 };
	var LIVE_INLINE_OK = {
		P: 1, H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, UL: 1, OL: 1, LI: 1, BLOCKQUOTE: 1,
		STRONG: 1, B: 1, EM: 1, I: 1, DEL: 1, S: 1, A: 1, CODE: 1, BR: 1, INPUT: 1, BDI: 1, SPAN: 1,
		BUTTON: 1, MARK: 1
	};

	var liveTurndown = null;
	var liveTurndownPromise = null;
	var liveFocusStart = null;
	var liveInputTimer = null;
	var liveBound = false;

	Object.assign(STR.en, {
		clearDoc: 'Clear', clearHint: 'Clear the whole document (a snapshot is saved first)',
		clearConfirm: 'Clear the entire document? A snapshot will be saved so you can restore it.',
		copyDocHint: 'Copy entire document as Markdown',
		copyDocDone: 'Copied',
		copyDocFail: 'Copy failed',
		viewMode: 'View mode', viewModeSplit: 'Split (editor + preview)',
		viewModeLive: 'Live (edit the preview directly)',
		liveUnmapped: 'Live editing unavailable for this document (unsupported structure). Switch to Split mode.',
		livePasteHint: 'Paste Markdown here (Ctrl+V) or click to start typing',
		liveSrcHint: 'Double-click or click </> to edit Markdown source',
		splitBlockHint: 'Double-click or click </> to edit this block’s Markdown source',
		editBlockSource: 'Edit block source',
		editBlockSourceHint: 'Ctrl+Enter to save · Esc to cancel',
		saveBlockSource: 'Save',
		inlineToolbarAria: 'Formatting toolbar'
	});
	Object.assign(STR.fa, {
		clearDoc: 'پاک‌کردن', clearHint: 'پاک‌کردن کل سند (قبلش یک نسخه ذخیره می‌شود)',
		clearConfirm: 'کل سند پاک شود؟ قبلش یک نسخه ذخیره می‌شود تا بتوانید بازیابی کنید.',
		copyDocHint: 'کپی کل سند به‌صورت Markdown',
		copyDocDone: 'کپی شد',
		copyDocFail: 'کپی ناموفق',
		viewMode: 'حالت نمایش', viewModeSplit: 'دوتایی (ویرایشگر + پیش‌نمایش)',
		viewModeLive: 'زنده (ویرایش مستقیم پیش‌نمایش)',
		liveUnmapped: 'ویرایش زنده برای این سند ممکن نیست (ساختار پشتیبانی‌نشده). به حالت دوتایی بروید.',
		livePasteHint: 'Markdown را اینجا پیست کنید (Ctrl+V) یا شروع به نوشتن کنید',
		liveSrcHint: 'دوبار کلیک یا دکمه </> برای ویرایش سورس Markdown',
		splitBlockHint: 'دوبار کلیک یا دکمه </> برای ویرایش سورس Markdown این بلوک',
		editBlockSource: 'ویرایش سورس بلوک',
		editBlockSourceHint: 'Ctrl+Enter ذخیره · Esc لغو',
		saveBlockSource: 'ذخیره',
		inlineToolbarAria: 'نوار ابزار قالب‌بندی'
	});

	function liveActive() {
		return document.body.classList.contains('live-mode');
	}

	/* Full preview (the display button) is read-only. Live editing stays on until that is on. */
	function liveEditing() {
		return liveActive() && !isFullview();
	}

	function liveLocked() {
		var doc = findDoc(docsState.activeId);
		return !!(doc && doc.pinned);
	}

	function liveOut() {
		return document.getElementById('output');
	}

	/* ── Turndown (lazy, classic script — same pattern as ensureWordBundle) ── */
	function liveBuildTurndown() {
		var td = new window.TurndownService({
			headingStyle: 'atx',
			hr: '---',
			bulletListMarker: '-',
			codeBlockStyle: 'fenced',
			emDelimiter: '*',
			strongDelimiter: '**',
			linkStyle: 'inlined'
		});
		td.addRule('liveStrike', {
			filter: ['del', 's'],
			replacement: function (content) { return '~~' + content + '~~'; }
		});
		td.addRule('liveTaskBox', {
			filter: function (node) { return node.nodeName === 'INPUT' && node.type === 'checkbox'; },
			replacement: function (content, node) { return (node.checked ? '[x]' : '[ ]') + ' '; }
		});
		/* Turndown's default is "-   item" (3 spaces); the app's docs use "- item". */
		td.addRule('liveListItem', {
			filter: 'li',
			replacement: function (content, node, options) {
				var prefix = options.bulletListMarker + ' ';
				var parent = node.parentNode;
				if (parent && parent.nodeName === 'OL') {
					var start = parent.getAttribute('start');
					var index = Array.prototype.indexOf.call(parent.children, node);
					prefix = (start ? Number(start) + index : index + 1) + '. ';
				}
				var pad = new Array(prefix.length + 1).join(' ');
				content = content.replace(/^\n+/, '').replace(/\n+$/, '\n').replace(/\n/gm, '\n' + pad);
				return prefix + content + (node.nextSibling && !/\n$/.test(content) ? '\n' : '');
			}
		});
		return td;
	}

	function liveEnsureTurndown() {
		if (liveTurndown) return Promise.resolve();
		if (window.TurndownService) {
			liveTurndown = liveBuildTurndown();
			return Promise.resolve();
		}
		if (liveTurndownPromise) return liveTurndownPromise;
		liveTurndownPromise = new Promise(function (resolve, reject) {
			var s = document.createElement('script');
			s.src = LIVE_TURNDOWN_SRC;
			s.onload = function () {
				if (!window.TurndownService) {
					liveTurndownPromise = null;
					reject(new Error('turndown has no api'));
					return;
				}
				liveTurndown = liveBuildTurndown();
				resolve();
			};
			s.onerror = function () {
				liveTurndownPromise = null;
				reject(new Error('turndown failed to load'));
			};
			document.head.appendChild(s);
		});
		return liveTurndownPromise;
	}

	/* HTML → Markdown for one preview block. Wrapped in a div because Turndown
	   ignores the root element's own tag and only converts its children. */
	function liveToMarkdown(el) {
		var wrap = document.createElement('div');
		var clone = el.cloneNode(true);
		clone.removeAttribute('contenteditable');
		stripPreviewChrome(clone);
		wrap.appendChild(clone);
		return liveTurndown.turndown(wrap).replace(/\u00a0/g, ' ').replace(/[\u200e\u200f]/g, '').trim();
	}

	/* ── Source mapping ── */
	/* Top-level marked tokens → absolute [start, end) offsets in the editor text.
	   Returns null if the lexer's raw text can't be found verbatim in the source
	   (tabs / whitespace-only lines are rewritten by marked) — then live editing is
	   refused rather than risking a write to the wrong range. */
	function liveBlockRanges(src) {
		var parts = splitFrontMatter(src);
		var body = parts.body;
		var base = src.length - body.length;
		if (typeof isBareMermaidBlock === 'function' && isBareMermaidBlock(body)) {
			var trimStart = body.search(/\S/);
			var trimEnd = body.replace(/\s+$/, '').length;
			return [{ start: base + (trimStart >= 0 ? trimStart : 0), end: base + trimEnd, type: 'code' }];
		}
		var tokens = marked.lexer(body);
		var ranges = [];
		var pos = 0;
		for (var i = 0; i < tokens.length; i++) {
			var tok = tokens[i];
			if (tok.type === 'space') continue;
			var raw = tok.raw || '';
			var idx = body.indexOf(raw, pos);
			if (idx < 0) return null;
			var end = idx + raw.length;
			pos = end;
			while (end > idx && body.charAt(end - 1) === '\n') end--;
			ranges.push({ start: base + idx, end: base + end, type: tok.type });
		}
		return ranges;
	}

	function liveIsEditable(el) {
		if (!LIVE_EDITABLE_TAGS[el.tagName]) return false;
		var all = el.querySelectorAll('*');
		for (var i = 0; i < all.length; i++) {
			var node = all[i];
			if (!LIVE_INLINE_OK[node.tagName]) return false;
			if (node.tagName === 'INPUT' && node.type !== 'checkbox') return false;
		}
		return true;
	}

	function liveSetHint(text) {
		var el = document.getElementById('live-hint');
		if (!el) return;
		el.textContent = text || '';
		el.classList.toggle('hidden', !text);
	}

	function enablePreviewTasks(out) {
		var boxes = out.querySelectorAll('li input[type="checkbox"]');
		for (var i = 0; i < boxes.length; i++) {
			boxes[i].disabled = false;
			boxes[i].removeAttribute('disabled');
			boxes[i].setAttribute('contenteditable', 'false');
		}
	}

	/* Flip the Nth GFM task marker only. Fenced code is skipped so a sample
	   "- [ ]" inside a code block cannot steal the checkbox's index. */
	function replaceTaskCheck(src, index, checked) {
		var lines = String(src).split('\n');
		var n = -1;
		var fence = '';
		var re = /^([ \t]*(?:>[ \t]*)*(?:[-*+]|\d+[.)])[ \t]+)\[[ xX]\]/;
		for (var i = 0; i < lines.length; i++) {
			var line = lines[i];
			var probe = line.replace(/\r$/, '');
			var fm = probe.match(/^(`{3,}|~{3,})/);
			if (fm) {
				var ch = fm[1].charAt(0);
				if (!fence) fence = ch;
				else if (ch === fence) fence = '';
				continue;
			}
			if (fence) continue;
			var m = probe.match(re);
			if (!m) continue;
			n++;
			if (n !== index) continue;
			var updated = probe.replace(re, m[1] + '[' + (checked ? 'x' : ' ') + ']');
			if (line.charAt(line.length - 1) === '\r') updated += '\r';
			lines[i] = updated;
			return lines.join('\n');
		}
		return null;
	}

	function liveAfterPreview() {
		var out = liveOut();
		if (!out) return;
		enablePreviewTasks(out);
		if (!liveEditing()) {
			liveSetHint('');
			out.removeAttribute('data-empty-hint');
			hideBlockChip();
			hideInlineToolbar();
			return;
		}
		var src = $editor.val();
		out.setAttribute('data-empty-hint', src.trim() ? '' : t('livePasteHint'));
		var ranges = liveBlockRanges(src);
		var kids = out.children;
		if (!ranges || ranges.length !== kids.length) {
			liveSetHint(t('liveUnmapped'));
			return;
		}
		liveSetHint('');
		var locked = liveLocked();
		var canEdit = !!liveTurndown && !locked;
		for (var i = 0; i < kids.length; i++) {
			var kid = kids[i];
			kid.setAttribute('data-src-start', String(ranges[i].start));
			kid.setAttribute('data-src-end', String(ranges[i].end));
			kid.setAttribute('data-src-type', ranges[i].type);
			if (!canEdit) continue;
			if (liveIsEditable(kid)) {
				kid.setAttribute('contenteditable', 'true');
				kid.setAttribute('spellcheck', 'false');
			} else {
				kid.classList.add('live-src');
				kid.setAttribute('title', t('liveSrcHint'));
			}
		}
		if (liveFocusStart !== null) {
			var want = String(liveFocusStart);
			liveFocusStart = null;
			for (var j = 0; j < kids.length; j++) {
				if (kids[j].getAttribute('data-src-start') !== want) continue;
				var target = kids[j];
				if (target.getAttribute('contenteditable') !== 'true') break;
				if (src.slice(ranges[j].start, ranges[j].end) === LIVE_PLACEHOLDER) {
					target.innerHTML = '';
					target.setAttribute('data-live-ph', '');
					/* dirty on purpose: if left empty, focusout removes the placeholder block */
					target.__liveDirty = true;
				}
				target.focus();
				var sel = window.getSelection();
				var range = document.createRange();
				range.selectNodeContents(target);
				range.collapse(true);
				sel.removeAllRanges();
				sel.addRange(range);
				if (target.scrollIntoView) target.scrollIntoView({ block: 'nearest' });
				break;
			}
		}
	}

	/* ── Source writes ── */
	function liveAfterWrite() {
		scheduleSave();
		refreshActiveTitleUi();
		updateWordCount();
	}

	function liveReplaceRange(start, end, text) {
		var v = $editor.val();
		$editor.val(v.slice(0, start) + text + v.slice(end));
		liveAfterWrite();
	}

	/* Cut [start,end) plus one adjoining blank-line separator. */
	function liveRemoveRange(start, end) {
		var v = $editor.val();
		if (v.slice(start - 2, start) === '\n\n') start -= 2;
		else if (v.slice(end, end + 2) === '\n\n') end += 2;
		liveReplaceRange(start, end, '');
	}

	function previewBlockFor(node) {
		var out = liveOut();
		var el = node && node.nodeType === 1 ? node : (node && node.parentElement);
		while (el && el.parentElement !== out) el = el.parentElement;
		return el && el.parentElement === out ? el : null;
	}

	function liveBlockFor(node) {
		var block = previewBlockFor(node);
		return block && block.hasAttribute('data-src-start') ? block : null;
	}

	function liveRange(block) {
		return {
			start: parseInt(block.getAttribute('data-src-start'), 10),
			end: parseInt(block.getAttribute('data-src-end'), 10)
		};
	}

	/* Write one edited block back into the source. Returns the markdown written
	   ('' if the block is empty — the caller decides whether to delete it). */
	function liveWriteBlock(block) {
		if (!block || !block.isConnected || !block.__liveDirty || !liveTurndown) return null;
		var md = liveToMarkdown(block);
		if (!md) return '';
		var r = liveRange(block);
		var cur = $editor.val().slice(r.start, r.end);
		if (md !== cur) {
			var delta = md.length - (r.end - r.start);
			liveReplaceRange(r.start, r.end, md);
			block.setAttribute('data-src-end', String(r.start + md.length));
			for (var s = block.nextElementSibling; s; s = s.nextElementSibling) {
				if (!s.hasAttribute('data-src-start')) continue;
				s.setAttribute('data-src-start', String(parseInt(s.getAttribute('data-src-start'), 10) + delta));
				s.setAttribute('data-src-end', String(parseInt(s.getAttribute('data-src-end'), 10) + delta));
			}
		}
		block.removeAttribute('data-live-ph');
		if (/^H[1-6]$/.test(block.tagName) && typeof buildTocFromHtml === 'function') buildTocFromHtml();
		return md;
	}

	function liveFinalizeBlock(block) {
		if (!block || !block.isConnected || !block.__liveDirty) return;
		var md = liveWriteBlock(block);
		block.__liveDirty = false;
		if (md === null) return;
		if (md === '') {
			var r = liveRange(block);
			liveRemoveRange(r.start, r.end);
			renderPreview();
			return;
		}
		/* Re-render only if the edit changed the block's structure (e.g. a paragraph
		   that now lexes as 2 blocks); otherwise the DOM is already correct and a
		   re-render would swallow the click that moved focus away. */
		var toks = marked.lexer(md).filter(function (tok) { return tok.type !== 'space'; });
		if (toks.length !== 1 || toks[0].type !== block.getAttribute('data-src-type')) {
			renderPreview();
		}
	}

	/* ── Enter splits a paragraph/heading into two source blocks ── */
	/* Works on clones only: the live DOM is untouched until the source is rewritten
	   and the preview re-rendered, so an early return can never leave a half-edited block. */
	function liveSplitBlock(block) {
		var sel = window.getSelection();
		if (!sel.rangeCount) return;
		var caret = sel.getRangeAt(0);
		if (!block.contains(caret.startContainer) || !block.contains(caret.endContainer)) return;
		var headR = document.createRange();
		headR.selectNodeContents(block);
		headR.setEnd(caret.startContainer, caret.startOffset);
		var tailR = document.createRange();
		tailR.selectNodeContents(block);
		tailR.setStart(caret.endContainer, caret.endOffset);
		var head = block.cloneNode(false);
		head.appendChild(headR.cloneContents());
		var tail = document.createElement('p');
		tail.appendChild(tailR.cloneContents());
		var beforeMd = liveToMarkdown(head);
		var afterMd = liveToMarkdown(tail);
		var r = liveRange(block);
		var text;
		var focusAt;
		if (!beforeMd && !afterMd) return;
		if (!beforeMd) {
			/* caret at the very start: add an empty paragraph above, keep the block */
			var whole = liveToMarkdown(block);
			text = LIVE_PLACEHOLDER + '\n\n' + whole;
			focusAt = r.start + LIVE_PLACEHOLDER.length + 2;
		} else {
			text = beforeMd + '\n\n' + (afterMd || LIVE_PLACEHOLDER);
			focusAt = r.start + beforeMd.length + 2;
		}
		liveReplaceRange(r.start, r.end, text);
		block.__liveDirty = false;
		liveFocusStart = focusAt;
		renderPreview();
	}
	/* ── Multi-line paste = Markdown: becomes new source blocks ── */
	function liveSetSource(text) {
		$editor.val(text);
		liveAfterWrite();
		renderPreview();
	}

	function liveCleanPaste(text) {
		var clean = String(text || '').replace(/\r\n?/g, '\n').replace(/\s+$/, '');
		if (typeof isBareMermaidBlock === 'function' && isBareMermaidBlock(clean)) {
			return '```mermaid\n' + clean.trim() + '\n```';
		}
		return clean;
	}

	function liveAppendMarkdown(text) {
		text = liveCleanPaste(text);
		if (!text) return;
		var src = $editor.val();
		var base = src.trim() ? src.replace(/\s+$/, '') + '\n\n' : '';
		liveSetSource(base + text + '\n');
	}

	function liveInsertAfter(block, text) {
		text = liveCleanPaste(text);
		if (!text) return;
		liveWriteBlock(block);
		block.__liveDirty = false;
		var r = liveRange(block);
		var v = $editor.val();
		var emptyPh = block.hasAttribute('data-live-ph') && !block.textContent.trim();
		if (emptyPh) liveSetSource(v.slice(0, r.start) + text + v.slice(r.end));
		else liveSetSource(v.slice(0, r.end) + '\n\n' + text + v.slice(r.end));
	}

	/* ── Popup source editor (live non-WYSIWYG blocks + split-mode dblclick) ── */
	var blockSrcDialogOpen = false;

	function openBlockSourceEditor(start, end, onDone) {
		var dlg = document.getElementById('block-src-dialog');
		var ta = document.getElementById('block-src-textarea');
		if (!dlg || !ta || blockSrcDialogOpen) return;
		var original = $editor.val().slice(start, end);
		blockSrcDialogOpen = true;
		ta.value = original;
		dlg.returnValue = '';

		function close(commit) {
			if (!blockSrcDialogOpen) return;
			blockSrcDialogOpen = false;
			dlg.close();
			document.removeEventListener('keydown', onKey, true);
			if (!commit) {
				if (onDone) onDone(false);
				return;
			}
			var next = ta.value.replace(/\s+$/, '');
			if (next === original) {
				if (onDone) onDone(false);
				return;
			}
			if (!next.trim()) liveRemoveRange(start, end);
			else liveReplaceRange(start, end, next);
			renderPreview();
			if (onDone) onDone(true);
		}

		function onKey(e) {
			if (isHalfSpaceEvent(e) && document.activeElement === ta) {
				e.preventDefault();
				insertHalfSpaceInTextarea(ta);
				return;
			}
			if (e.key === 'Escape') {
				e.preventDefault();
				close(false);
			} else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
				e.preventDefault();
				close(true);
			}
		}

		var form = dlg.querySelector('.block-src-dialog-form');
		var cancelBtn = dlg.querySelector('.block-src-dialog-cancel');
		var closeBtn = dlg.querySelector('.block-src-dialog-close');

		function onSubmit(e) {
			e.preventDefault();
			close(true);
		}

		form.addEventListener('submit', onSubmit, { once: true });
		cancelBtn.addEventListener('click', function () { close(false); }, { once: true });
		closeBtn.addEventListener('click', function () { close(false); }, { once: true });
		dlg.addEventListener('cancel', function (e) {
			e.preventDefault();
			close(false);
		}, { once: true });
		document.addEventListener('keydown', onKey, true);

		if (typeof dlg.showModal === 'function') dlg.showModal();
		else dlg.setAttribute('open', '');
		requestAnimationFrame(function () {
			ta.focus();
			ta.setSelectionRange(0, 0);
		});
	}

	function liveEditSource(block) {
		if (block.__liveEditing) return;
		block.__liveEditing = true;
		var r = liveRange(block);
		openBlockSourceEditor(r.start, r.end, function () {
			block.__liveEditing = false;
		});
	}

	function splitEditBlock(block) {
		var src = $editor.val();
		var ranges = liveBlockRanges(src);
		var kids = liveOut().children;
		var idx = Array.prototype.indexOf.call(kids, block);
		if (!ranges || idx < 0 || idx >= ranges.length || kids.length !== ranges.length) return;
		openBlockSourceEditor(ranges[idx].start, ranges[idx].end);
	}

	/* ── Floating inline editor toolbar + block quick-edit chip ── */
	var inlineToolbarEl = null;
	var blockChipEl = null;
	var hoveredBlock = null;

	function ensureInlineToolbar() {
		if (inlineToolbarEl) return inlineToolbarEl;
		var bar = document.createElement('div');
		bar.className = 'live-inline-toolbar hidden';
		bar.setAttribute('role', 'toolbar');
		bar.setAttribute('aria-label', t('inlineToolbarAria'));
		bar.innerHTML =
			'<button type="button" class="live-inline-btn" data-cmd="bold" title="Bold (Ctrl+B)"><strong>B</strong></button>' +
			'<button type="button" class="live-inline-btn" data-cmd="italic" title="Italic (Ctrl+I)"><em>I</em></button>' +
			'<button type="button" class="live-inline-btn" data-cmd="strikeThrough" title="Strikethrough">S̶</button>' +
			'<button type="button" class="live-inline-btn" data-cmd="inline-code" title="Inline code">&lt;/&gt;</button>' +
			'<button type="button" class="live-inline-btn" data-cmd="link" title="Link">🔗</button>' +
			'<span class="live-inline-sep"></span>' +
			'<button type="button" class="live-inline-btn" data-cmd="h2" title="Heading 2">H2</button>' +
			'<button type="button" class="live-inline-btn" data-cmd="h3" title="Heading 3">H3</button>' +
			'<button type="button" class="live-inline-btn" data-cmd="p" title="Paragraph">P</button>' +
			'<span class="live-inline-sep"></span>' +
			'<button type="button" class="live-inline-btn live-inline-btn--src" data-cmd="block-src" title="Edit Markdown source (Popup)">✎ MD</button>';

		bar.addEventListener('mousedown', function (e) {
			/* Keep text selection inside contenteditable block */
			e.preventDefault();
		});

		bar.addEventListener('click', function (e) {
			var btn = e.target.closest('[data-cmd]');
			if (!btn) return;
			var cmd = btn.getAttribute('data-cmd');
			var sel = window.getSelection();
			var block = sel && sel.anchorNode ? liveBlockFor(sel.anchorNode) : hoveredBlock;
			if (!block) return;

			if (cmd === 'block-src') {
				hideInlineToolbar();
				if (block.hasAttribute('data-src-start')) {
					var r = liveRange(block);
					openBlockSourceEditor(r.start, r.end);
				} else {
					splitEditBlock(block);
				}
				return;
			}

			if (!liveEditing() || block.getAttribute('contenteditable') !== 'true') return;

			if (cmd === 'bold' || cmd === 'italic' || cmd === 'strikeThrough') {
				document.execCommand(cmd, false, null);
				block.__liveDirty = true;
				liveWriteBlock(block);
			} else if (cmd === 'inline-code') {
				if (sel && !sel.isCollapsed) {
					var text = sel.toString();
					document.execCommand('insertHTML', false, '<code>' + escapeHtml(text) + '</code>');
					block.__liveDirty = true;
					liveWriteBlock(block);
				}
			} else if (cmd === 'link') {
				var url = window.prompt('URL:', 'https://');
				if (url) {
					document.execCommand('createLink', false, url);
					block.__liveDirty = true;
					liveWriteBlock(block);
				}
			} else if (cmd === 'h2' || cmd === 'h3' || cmd === 'p') {
				var r2 = liveRange(block);
				var md = liveToMarkdown(block).replace(/^#{1,6}\s+/, '');
				var prefix = cmd === 'h2' ? '## ' : (cmd === 'h3' ? '### ' : '');
				liveReplaceRange(r2.start, r2.end, prefix + md);
				hideInlineToolbar();
				renderPreview();
				return;
			}
			updateInlineToolbarPosition();
		});

		document.body.appendChild(bar);
		inlineToolbarEl = bar;
		return bar;
	}

	function hideInlineToolbar() {
		if (inlineToolbarEl) inlineToolbarEl.classList.add('hidden');
	}

	function updateInlineToolbarPosition() {
		if (!liveEditing() || liveLocked()) {
			hideInlineToolbar();
			return;
		}
		var sel = window.getSelection();
		if (!sel || sel.isCollapsed || !sel.rangeCount) {
			hideInlineToolbar();
			return;
		}
		var block = liveBlockFor(sel.anchorNode);
		if (!block || block.getAttribute('contenteditable') !== 'true') {
			hideInlineToolbar();
			return;
		}
		var range = sel.getRangeAt(0);
		var rect = range.getBoundingClientRect();
		if (!rect || (!rect.width && !rect.height)) {
			hideInlineToolbar();
			return;
		}
		var bar = ensureInlineToolbar();
		bar.classList.remove('hidden');
		var bw = bar.offsetWidth || 280;
		var bh = bar.offsetHeight || 36;
		var left = Math.max(8, Math.min(window.innerWidth - bw - 8, rect.left + rect.width / 2 - bw / 2));
		var top = rect.top - bh - 8;
		if (top < 8) top = rect.bottom + 8;
		bar.style.left = Math.round(left) + 'px';
		bar.style.top = Math.round(top) + 'px';
	}

	function ensureBlockChip() {
		if (blockChipEl) return blockChipEl;
		var btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'live-block-chip hidden';
		btn.innerHTML = '✎ MD';
		btn.setAttribute('title', t('liveSrcHint'));
		btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
		btn.addEventListener('click', function (e) {
			e.preventDefault();
			e.stopPropagation();
			if (isFullview() || !hoveredBlock) return;
			if (hoveredBlock.hasAttribute('data-src-start')) {
				var r = liveRange(hoveredBlock);
				openBlockSourceEditor(r.start, r.end);
			} else {
				splitEditBlock(hoveredBlock);
			}
		});
		document.body.appendChild(btn);
		blockChipEl = btn;
		return btn;
	}

	function hideBlockChip() {
		if (blockChipEl) blockChipEl.classList.add('hidden');
	}

	function positionBlockChip(block) {
		if (!block || !liveEditing() || liveLocked() || blockSrcDialogOpen) {
			hideBlockChip();
			return;
		}
		hoveredBlock = block;
		var chip = ensureBlockChip();
		chip.setAttribute('title', liveActive() ? t('liveSrcHint') : t('splitBlockHint'));
		chip.classList.remove('hidden');
		var rect = block.getBoundingClientRect();
		var top = Math.max(52, rect.top + 4);
		var left = contentDir === 'rtl' ? Math.max(8, rect.left + 6) : Math.min(window.innerWidth - 64, rect.right - 56);
		chip.style.top = Math.round(top) + 'px';
		chip.style.left = Math.round(left) + 'px';
	}

	/* ── Events (delegated on #output once; the node itself is never replaced) ── */
	function liveBindEvents() {
		if (liveBound) return;
		var out = liveOut();
		if (!out) return;
		liveBound = true;

		out.addEventListener('input', function (e) {
			if (!liveEditing() || e.isComposing) return;
			var block = liveBlockFor(e.target);
			if (!block || block.getAttribute('contenteditable') !== 'true') return;
			block.__liveDirty = true;
			clearTimeout(liveInputTimer);
			liveInputTimer = setTimeout(function () { liveWriteBlock(block); }, 250);
		});

		out.addEventListener('compositionend', function (e) {
			var block = liveEditing() && liveBlockFor(e.target);
			if (!block || block.getAttribute('contenteditable') !== 'true') return;
			block.__liveDirty = true;
			clearTimeout(liveInputTimer);
			liveInputTimer = setTimeout(function () { liveWriteBlock(block); }, 250);
		});

		out.addEventListener('focusout', function (e) {
			if (!liveEditing()) return;
			var block = liveBlockFor(e.target);
			if (!block || block.getAttribute('contenteditable') !== 'true') return;
			clearTimeout(liveInputTimer);
			liveFinalizeBlock(block);
		});

		out.addEventListener('keydown', function (e) {
			if (!liveEditing()) return;
			var block = liveBlockFor(e.target);
			if (!block || block.getAttribute('contenteditable') !== 'true') return;
			if (e.key === 'Escape') {
				block.blur();
				return;
			}
			if (isHalfSpaceEvent(e)) {
				e.preventDefault();
				document.execCommand('insertText', false, '\u200C');
				block.__liveDirty = true;
				clearTimeout(liveInputTimer);
				liveInputTimer = setTimeout(function () { liveWriteBlock(block); }, 250);
				return;
			}
			if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing &&
				/^(P|H[1-6])$/.test(block.tagName)) {
				e.preventDefault();
				liveSplitBlock(block);
			}
		});

		out.addEventListener('paste', function (e) {
			if (!liveEditing()) return;
			var block = liveBlockFor(e.target);
			if (!block || block.getAttribute('contenteditable') !== 'true') return;
			var text = e.clipboardData && e.clipboardData.getData('text/plain');
			if (!text) return;
			e.preventDefault();
			if (/\n/.test(text.replace(/\n+$/, ''))) liveInsertAfter(block, text);
			else document.execCommand('insertText', false, text);
		});

		out.addEventListener('change', function (e) {
			var input = e.target;
			if (!input || input.type !== 'checkbox' || !input.closest || !input.closest('li')) return;
			if (liveLocked()) {
				input.checked = !input.checked;
				return;
			}
			var boxes = out.querySelectorAll('li input[type="checkbox"]');
			var index = -1;
			for (var i = 0; i < boxes.length; i++) {
				if (boxes[i] === input) { index = i; break; }
			}
			if (index < 0) return;
			var next = replaceTaskCheck($editor.val(), index, input.checked);
			if (next == null) {
				input.checked = !input.checked;
				return;
			}
			if (next === $editor.val()) return;
			clearTimeout(liveInputTimer);
			var top = out.scrollTop;
			var left = out.scrollLeft;
			var ta = $editor[0];
			var ss = ta ? ta.selectionStart : null;
			var se = ta ? ta.selectionEnd : null;
			$editor.val(next);
			if (ta && ss != null) {
				ta.selectionStart = ss;
				ta.selectionEnd = se;
			}
			onEditorChange();
			requestAnimationFrame(function () {
				var box = document.getElementById('output');
				if (!box) return;
				box.scrollTop = top;
				box.scrollLeft = left;
			});
		});

		out.addEventListener('dblclick', function (e) {
			if (!liveEditing() || liveLocked()) return;
			if (e.target.closest('a,button,input,.code-copy,.mermaid-toolbar,.mermaid-viewport')) return;
			var liveBlock = liveBlockFor(e.target);
			if (liveBlock && liveBlock.classList.contains('live-src')) {
				e.preventDefault();
				liveEditSource(liveBlock);
			}
		});

		document.addEventListener('paste', function (e) {
			if (!liveEditing() || liveLocked()) return;
			var tgt = e.target;
			if (tgt && tgt.closest && tgt.closest('input,textarea,select,dialog,[contenteditable="true"]')) return;
			var text = e.clipboardData && e.clipboardData.getData('text/plain');
			if (!text) return;
			e.preventDefault();
			liveAppendMarkdown(text);
		});

		out.addEventListener('click', function (e) {
			if (!liveEditing() || liveLocked() || e.target !== out || $editor.val().trim()) return;
			$editor.val(LIVE_PLACEHOLDER + '\n');
			liveFocusStart = 0;
			renderPreview();
		});

		document.addEventListener('selectionchange', function () {
			if (!liveEditing()) {
				hideInlineToolbar();
				return;
			}
			updateInlineToolbarPosition();
		});

		out.addEventListener('mousemove', function (e) {
			if (!liveEditing() || liveLocked()) {
				hideBlockChip();
				return;
			}
			var block = previewBlockFor(e.target);
			if (!block) {
				hideBlockChip();
				return;
			}
			if (block !== hoveredBlock || (blockChipEl && blockChipEl.classList.contains('hidden'))) {
				positionBlockChip(block);
			}
		});

		out.addEventListener('mouseleave', function (e) {
			if (e.relatedTarget && blockChipEl && (e.relatedTarget === blockChipEl || blockChipEl.contains(e.relatedTarget))) return;
			hideBlockChip();
		});

		out.addEventListener('scroll', function () {
			hideInlineToolbar();
			hideBlockChip();
		}, { passive: true });
	}

	function copyActiveDocument() {
		var text = $editor.val();
		if (!text) return;
		var btn = document.getElementById('btn-copy-doc');
		copyText(text).then(function () {
			if (!btn) return;
			btn.classList.add('is-copied');
			btn.setAttribute('title', t('copyDocDone'));
			setTimeout(function () {
				btn.classList.remove('is-copied');
				btn.setAttribute('title', t('copyDocHint'));
			}, 1400);
		}).catch(function () {
			if (btn) window.alert(t('copyDocFail'));
		});
	}

	function clearActiveDocument() {
		var doc = findDoc(docsState.activeId);
		if (!doc || doc.pinned) {
			window.alert(t('snapshotLocked'));
			return;
		}
		if (!$editor.val().trim()) return;
		if (api) api.persistActiveFromEditor({ silentList: true });
		pushSnapshot(doc, 'clear');
		$editor.val('');
		liveAfterWrite();
		renderPreview();
	}

	function normalizeViewMode(mode) {
		return mode === 'live' ? 'live' : 'split';
	}

	function applyViewMode(mode, skipRender) {
		mode = normalizeViewMode(mode);
		storageSet(VIEW_MODE_KEY, mode);
		document.body.classList.toggle('live-mode', mode === 'live');
		var sel = document.getElementById('header-viewmode');
		if (sel) sel.value = mode;
		liveBindEvents();
		if (mode === 'live' && !isFullview()) {
			liveEnsureTurndown().then(liveAfterPreview, function () {});
		}
		if (!skipRender && api && api.renderPreview) api.renderPreview();
	}

	window.rtlmdOnFullviewChange = function () {
		if (!api) return;
		if (isFullview()) {
			var editing = document.querySelectorAll('#output [contenteditable="true"]');
			for (var i = 0; i < editing.length; i++) {
				if (editing[i].__liveDirty) liveFinalizeBlock(editing[i]);
			}
		}
		var active = document.activeElement;
		if (active && active.getAttribute && active.getAttribute('contenteditable') === 'true') {
			active.blur();
		}
		hideBlockChip();
		hideInlineToolbar();
		if (liveActive() && !isFullview()) {
			liveEnsureTurndown().then(function () {
				if (api && api.renderPreview) api.renderPreview();
			}, function () {});
			return;
		}
		if (api.renderPreview) api.renderPreview();
	};

/* ===== src: app/js/src/extras/50-snapshots.js ===== */
/* ── 50-snapshots.js ──
   Document version snapshots + duplicate-doc hook. */
	function pushSnapshot(doc, label) {
		if (!doc || doc.pinned) return;
		doc.snapshots = doc.snapshots || [];
		var content = doc.content;
		if (api.getEditor && api.getEditor().length && doc.id === api.docsState.activeId) {
			content = api.getEditor().val();
		}
		doc.snapshots.unshift({
			at: Date.now(),
			label: label || '',
			content: content
		});
		if (doc.snapshots.length > MAX_SNAPSHOTS) doc.snapshots.length = MAX_SNAPSHOTS;
		api.writeDocs(api.docsState.items);
	}

	function restoreSnapshot(doc, snap) {
		if (!doc || !snap) return;
		if (!api.confirmLeaveIfDiskDirty()) return;
		doc.content = snap.content;
		doc.updatedAt = Date.now();
		api.writeDocs(api.docsState.items);
		if (doc.id === api.docsState.activeId) {
			api.loadDocIntoEditor(doc);
		} else {
			api.renderDocList();
		}
	}

	function openSnapshotDialog() {
		if (!api) return;
		var doc = api.findDoc(api.docsState.activeId);
		if (!doc) return;
		var snaps = doc.snapshots || [];
		if (!snaps.length) {
			window.alert(t('noSnapshots'));
			return;
		}
		var lines = snaps.map(function (s, i) {
			return (i + 1) + '. ' + new Date(s.at).toLocaleString() + (s.label ? ' — ' + s.label : '');
		}).join('\n');
		var pick = window.prompt(t('restoreSnapshot') + '\n\n' + lines, '1');
		if (pick === null) return;
		var idx = parseInt(pick, 10) - 1;
		if (isNaN(idx) || idx < 0 || idx >= snaps.length) return;
		restoreSnapshot(doc, snaps[idx]);
	}

	window.rtlmdDuplicateDoc = function (id) {
		if (!api) return;
		var src = api.findDoc(id);
		if (!src) return;
		api.createDoc(src.content, (src.title || api.UNTITLED) + ' (copy)', {
			titleLocked: true,
			groupId: src.groupId || null,
			readMark: src.readMark || ''
		});
	};

/* ===== src: app/js/src/extras/60-export-word.js ===== */
/* ── 60-export-word.js ──
   Real .docx export (lazy OOXML bundle) with styled .doc fallback. */
	var WORD_BUNDLE_SRC = 'assets/vendor/docx/word-docx.bundle.js';
	var WORD_DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
	var wordBundlePromise = null;

	/* Real .docx export is lazy-loaded so the ~400 KB OOXML engine never slows
	   down startup; the bundle is same-origin + SW-precached, so offline works. */
	function ensureWordBundle() {
		if (window.RtlmWordDocx && typeof window.RtlmWordDocx.buildDocxBlob === 'function') {
			return Promise.resolve();
		}
		if (wordBundlePromise) return wordBundlePromise;
		wordBundlePromise = new Promise(function (resolve, reject) {
			var s = document.createElement('script');
			s.src = WORD_BUNDLE_SRC;
			s.onload = function () {
				if (window.RtlmWordDocx && typeof window.RtlmWordDocx.buildDocxBlob === 'function') resolve();
				else reject(new Error('word bundle has no api'));
			};
			s.onerror = function () { reject(new Error('word bundle failed to load')); };
			document.head.appendChild(s);
		});
		return wordBundlePromise;
	}

	function downloadBlob(blob, filename, type) {
		var out = blob instanceof Blob ? blob : new Blob([blob], { type: type });
		var url = URL.createObjectURL(out);
		var a = document.createElement('a');
		a.href = url;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		a.remove();
		setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
	}

	function legacyWordDoc(doc) {
		var styledHtml = null;
		if (api && typeof api.buildWordDocument === 'function') {
			try { styledHtml = api.buildWordDocument(doc.title); } catch (e) { styledHtml = null; }
		}
		if (!styledHtml) {
			var raw = document.getElementById('output').innerHTML;
			styledHtml = '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body dir="' +
				api.getContentDir() + '">' + raw + '</body></html>';
		}
		api.downloadFile('﻿' + styledHtml, api.slugifyFilename(doc.title) + '.doc', 'application/msword');
	}

	window.rtlmdExportDocx = function () {
		if (!api) return;
		var doc = api.findDoc(api.docsState.activeId);
		if (!doc) return;
		var btn = document.querySelector('[data-export="docx"]');
		if (btn) btn.disabled = true;
		function done() { if (btn) btn.disabled = false; }
		ensureWordBundle().then(function () {
			return window.RtlmWordDocx.buildDocxBlob({
				title: doc.title,
				dir: api.getContentDir(),
				html: document.getElementById('output').innerHTML
			});
		}).then(function (blob) {
			downloadBlob(blob, api.slugifyFilename(doc.title) + '.docx', WORD_DOCX_MIME);
			done();
		}).catch(function () {
			/* offline-safe fallback: styled Word-HTML (.doc) */
			try {
				legacyWordDoc(doc);
			} catch (e) {
				window.alert(t('wordExportFailed'));
			}
			done();
		});
	};

/* ===== src: app/js/src/extras/70-backup-folder.js ===== */
/* ── 70-backup-folder.js ──
   JSON backup export/import, open-folder-from-disk. */
	function exportBackup() {
		if (!api) return;
		var payload = {
			version: 1,
			exportedAt: Date.now(),
			docs: api.docsState.items,
			groups: typeof window.rtlmdGetGroups === 'function' ? window.rtlmdGetGroups() : []
		};
		api.downloadFile(JSON.stringify(payload, null, 2), 'markdown-tools-backup.json', 'application/json');
	}

	function importBackup(file) {
		if (!api || !file) return;
		file.text().then(function (text) {
			var data = JSON.parse(text);
			if (!data || !Array.isArray(data.docs)) throw new Error('invalid');
			if (!window.confirm('Replace all local documents with backup?')) return;
			api.writeDocs(data.docs.map(function (d) {
				return {
					id: d.id || api.uid(),
					title: d.title || api.UNTITLED,
					content: d.content || '',
					pinned: !!d.pinned,
					sourcePath: d.sourcePath || null,
					titleLocked: !!d.titleLocked,
					lastSavedToDisk: typeof d.lastSavedToDisk === 'string' ? d.lastSavedToDisk : null,
					snapshots: Array.isArray(d.snapshots) ? d.snapshots : [],
					groupId: d.groupId || null,
					readMark: typeof d.readMark === 'string' ? d.readMark : '',
					updatedAt: d.updatedAt || Date.now(),
					createdAt: d.createdAt || Date.now()
				};
			}));
			if (Array.isArray(data.groups) && typeof window.rtlmdReplaceGroups === 'function') {
				window.rtlmdReplaceGroups(data.groups);
			}
			var first = api.docsState.items[0];
			if (first) api.loadDocIntoEditor(first);
			api.renderDocList();
		}).catch(function () {
			window.alert('Invalid backup file.');
		});
	}

	async function openFolderFromDisk() {
		if (!api || typeof api.openDirectoryHandle !== 'function') return;
		if (typeof window.showDirectoryPicker !== 'function') {
			window.alert('Folder open needs Chrome/Edge File System Access API.');
			return;
		}
		try {
			var dir = await window.showDirectoryPicker({ mode: 'readwrite' });
			await api.openDirectoryHandle(dir);
		} catch (err) {
			if (err && err.name === 'AbortError') return;
			window.alert('Could not open folder.');
		}
	}

/* ===== src: app/js/src/extras/80-settings.js ===== */
/* ── 80-settings.js ──
   Line numbers, disk autosave, spellcheck pref, settings dialog. */
	function syncLineNumbers() {
		var ta = document.querySelector('#textbox textarea');
		var gutter = document.getElementById('line-numbers');
		if (!ta || !gutter) return;
		if (storageGet(LINE_NUM_KEY, '0') !== '1') {
			gutter.classList.add('hidden');
			return;
		}
		gutter.classList.remove('hidden');
		var lines = String(ta.value || '').split('\n').length;
		var nums = [];
		for (var i = 1; i <= lines; i++) nums.push(i);
		gutter.textContent = nums.join('\n');
		gutter.scrollTop = ta.scrollTop;
	}

	function bindLineNumbers() {
		var ta = document.querySelector('#textbox textarea');
		if (!ta) return;
		ta.addEventListener('scroll', syncLineNumbers);
		ta.addEventListener('input', syncLineNumbers);
	}

	var autosaveTimer = null;
	function setupAutosave() {
		clearInterval(autosaveTimer);
		if (storageGet(AUTOSAVE_KEY, '0') !== '1') return;
		autosaveTimer = setInterval(function () {
			if (!api || !api.isActiveDocDiskDirty()) return;
			var doc = api.findDoc(api.docsState.activeId);
			if (!doc || !api.canWriteDocToDisk(doc)) return;
			api.persistActiveFromEditor({ silentList: true });
			api.saveActiveDocToDisk();
		}, 45000);
	}

	function applySpellcheckPref() {
		var ta = document.querySelector('#textbox textarea');
		if (!ta) return;
		ta.spellcheck = storageGet(SPELL_KEY, '0') === '1';
	}

	function openSettings() {
		var dlg = document.getElementById('settings-dialog');
		if (!dlg) return;
		dlg.querySelector('#set-lang').value = lang();
		dlg.querySelector('#set-spell').checked = storageGet(SPELL_KEY, '0') === '1';
		dlg.querySelector('#set-autosave').checked = storageGet(AUTOSAVE_KEY, '0') === '1';
		dlg.querySelector('#set-linenum').checked = storageGet(LINE_NUM_KEY, '0') === '1';
		dlg.querySelector('#set-toc').checked = storageGet(TOC_KEY, '1') !== '0';
		dlg.showModal();
	}

	function saveSettingsFromDialog() {
		var dlg = document.getElementById('settings-dialog');
		if (!dlg) return;
		storageSet(LANG_KEY, dlg.querySelector('#set-lang').value);
		storageSet(SPELL_KEY, dlg.querySelector('#set-spell').checked ? '1' : '0');
		storageSet(AUTOSAVE_KEY, dlg.querySelector('#set-autosave').checked ? '1' : '0');
		storageSet(LINE_NUM_KEY, dlg.querySelector('#set-linenum').checked ? '1' : '0');
		storageSet(TOC_KEY, dlg.querySelector('#set-toc').checked ? '1' : '0');
		applyI18n();
		applySpellcheckPref();
		setupAutosave();
		syncLineNumbers();
		syncTocVisibility();
		dlg.close();
	}

/* ===== src: app/js/src/extras/90-init.js ===== */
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

}());
