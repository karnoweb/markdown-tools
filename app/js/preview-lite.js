(function () {
	'use strict';

	var DIR_KEY = 'rtlmd-preview-dir';
	var FONT_KEY = 'rtlmd-preview-font';
	var SIZE_KEY = 'rtlmd-preview-size';
	var THEME_KEY = 'rtlmd-preview-theme';

	var output = document.getElementById('output');
	var empty = document.getElementById('pv-empty');
	var dirBtn = document.getElementById('pv-dir');
	var schemeBtn = document.getElementById('pv-scheme');
	var settingsBtn = document.getElementById('pv-settings');
	var dialog = document.getElementById('pv-dialog');
	var fontInput = document.getElementById('pv-font');
	var sizeInput = document.getElementById('pv-size');
	var themeInput = document.getElementById('pv-theme');

	var DARK = {
		'karnoweb-dark': 1,
		'github-dark': 1, 'github-dimmed': 1, 'one-dark': 1, 'tokyo-night': 1,
		'nord-polar': 1, 'dracula-night': 1, 'solarized-dark': 1, 'gruvbox-dark': 1,
		'rose-pine-moon': 1, 'catppuccin-mocha': 1, graphite: 1, 'oled-black': 1,
		'contrast-dark': 1
	};
	var PAIR = {
		'karnoweb': 'karnoweb-dark',
		'karnoweb-dark': 'karnoweb',
		sepia: 'graphite',
		graphite: 'sepia',
		'solarized-light': 'solarized-dark',
		'solarized-dark': 'solarized-light',
		'gruvbox-light': 'gruvbox-dark',
		'gruvbox-dark': 'gruvbox-light',
		'rose-pine-dawn': 'rose-pine-moon',
		'rose-pine-moon': 'rose-pine-dawn',
		'catppuccin-latte': 'catppuccin-mocha',
		'catppuccin-mocha': 'catppuccin-latte',
		'github-light': 'github-dark',
		'github-dark': 'github-light',
		'github-dimmed': 'github-light',
		'writer-light': 'oled-black',
		'oled-black': 'writer-light',
		'contrast-light': 'contrast-dark',
		'contrast-dark': 'contrast-light'
	};

	var dir = storageGet(DIR_KEY, 'rtl') === 'ltr' ? 'ltr' : 'rtl';
	var font = storageGet(FONT_KEY, 'Vazirmatn, Tahoma, sans-serif');
	var size = storageGet(SIZE_KEY, '17');
	var theme = storageGet(THEME_KEY, 'system');
	var mathItems = [];
	var loads = {};

	var SANITIZE = {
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
			'role', 'aria-label', 'tabindex'
		],
		ALLOW_DATA_ATTR: true
	};

	function storageGet(key, fallback) {
		try {
			var v = localStorage.getItem(key);
			return v !== null ? v : fallback;
		} catch (e) {
			return fallback;
		}
	}

	function storageSet(key, val) {
		try { localStorage.setItem(key, val); } catch (e) {}
	}

	function escapeHtml(s) {
		return String(s)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;');
	}

	function loadAsset(kind, href) {
		if (loads[href]) return loads[href];
		loads[href] = new Promise(function (resolve, reject) {
			var el = document.createElement(kind === 'css' ? 'link' : 'script');
			if (kind === 'css') {
				el.rel = 'stylesheet';
				el.href = href;
			} else {
				el.src = href;
			}
			el.onload = function () { resolve(); };
			el.onerror = function () { reject(new Error(href)); };
			document.head.appendChild(el);
		});
		return loads[href];
	}

	function systemTheme() {
		return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'karnoweb-dark' : 'karnoweb';
	}

	function resolvedTheme() {
		if (!themeInput.querySelector('option[value="' + theme + '"]')) theme = 'system';
		return theme === 'system' ? systemTheme() : theme;
	}

	function applyChrome() {
		var root = document.documentElement;
		var resolved = resolvedTheme();
		root.setAttribute('data-theme', resolved);
		root.style.setProperty('--pv-font', font);
		root.style.setProperty('--pv-size', size + 'px');
		output.setAttribute('dir', dir);
		dirBtn.textContent = dir === 'rtl' ? 'راست‌به‌چپ' : 'چپ‌به‌راست';
		dirBtn.setAttribute('aria-pressed', dir === 'rtl' ? 'true' : 'false');
		schemeBtn.textContent = DARK[resolved] ? 'تیره' : 'روشن';
		fontInput.value = font;
		sizeInput.value = size;
		themeInput.value = theme;
	}

	function splitFrontMatter(src) {
		var text = String(src || '');
		var m = text.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
		return m ? text.slice(m[0].length) : text;
	}

	function isBareMermaid(text) {
		var s = String(text || '').trim();
		if (!s || s.indexOf('\n') === -1) return false;
		if (!/^(?:flowchart|graph|sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|journey|gantt|pie|mindmap|timeline|gitGraph|C4Context|sankey-beta|xychart-beta)\b/.test(s)) return false;
		return /-->|---|-\.-|==>|->>|-->>|\bsubgraph\b|\bparticipant\b/.test(s);
	}

	function preprocess(src) {
		mathItems = [];
		var body = splitFrontMatter(src);
		var fences = [];
		body = body.replace(/(^|\n)[ \t]{0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?\n[ \t]{0,3}\2[ \t]*(?=\n|$)/g, function (match) {
			fences.push(match);
			return '\u0000FENCE' + (fences.length - 1) + '\u0000';
		});
		var inlines = [];
		body = body.replace(/(`+)[^`]*?\1/g, function (match) {
			inlines.push(match);
			return '\u0000CODE' + (inlines.length - 1) + '\u0000';
		});
		body = body.replace(/\$\$([\s\S]+?)\$\$/g, function (_, tex) {
			var i = mathItems.length;
			mathItems.push({ display: true, tex: tex.trim() });
			return '\n\n<div class="rtlmd-math-ph" data-math-index="' + i + '"></div>\n\n';
		});
		body = body.replace(/(^|[^\\])\$([^\$\n]+?)\$/g, function (m, pre, tex) {
			var i = mathItems.length;
			mathItems.push({ display: false, tex: tex.trim() });
			return pre + '<span class="rtlmd-math-ph" data-math-index="' + i + '"></span>';
		});
		body = body.replace(/\u0000CODE(\d+)\u0000/g, function (_, idx) {
			return inlines[Number(idx)] || '';
		});
		body = body.replace(/\u0000FENCE(\d+)\u0000/g, function (_, idx) {
			return fences[Number(idx)] || '';
		});
		return body;
	}

	function renderMarkdown(src) {
		var renderer = new marked.Renderer();
		renderer.code = function (code, lang) {
			var norm = String(lang || '').toLowerCase().trim().replace(/[^a-z0-9#+.-]/g, '');
			if (norm === 'mermaid' || (!norm && isBareMermaid(code))) {
				return '<div class="mermaid-wrap" dir="ltr"><pre class="mermaid">' + escapeHtml(code) + '</pre></div>';
			}
			var klass = norm ? ' class="language-' + norm + '"' : '';
			return '<pre dir="ltr"><code' + klass + '>' + escapeHtml(code) + '</code></pre>';
		};
		var html = marked.parse(preprocess(src), { renderer: renderer, gfm: true, breaks: false });
		if (window.DOMPurify && typeof window.DOMPurify.sanitize === 'function') {
			html = window.DOMPurify.sanitize(html, SANITIZE);
		} else {
			html = escapeHtml(html);
		}
		return html;
	}

	function paintMath() {
		var nodes = output.querySelectorAll('.rtlmd-math-ph');
		if (!nodes.length) return Promise.resolve();
		return Promise.all([
			loadAsset('css', 'assets/vendor/katex/katex.min.css'),
			loadAsset('js', 'assets/vendor/katex/katex.min.js')
		]).then(function () {
			nodes.forEach(function (el) {
				var item = mathItems[Number(el.getAttribute('data-math-index'))];
				if (!item || typeof katex === 'undefined') return;
				var box = document.createElement(item.display ? 'div' : 'span');
				box.className = item.display ? 'math-block' : 'math-inline';
				box.setAttribute('dir', 'ltr');
				box.innerHTML = katex.renderToString(item.tex, { displayMode: item.display, throwOnError: false, output: 'html' });
				el.replaceWith(box);
			});
		}).catch(function () {});
	}

	function paintCode() {
		var codes = output.querySelectorAll('pre code[class*="language-"]:not(.language-none)');
		if (!codes.length) return Promise.resolve();
		return Promise.all([
			loadAsset('css', 'assets/vendor/prism/themes/prism-tomorrow.min.css'),
			loadAsset('js', 'assets/vendor/prism/prism.min.js')
		]).then(function () {
			return loadAsset('js', 'assets/vendor/prism/plugins/autoloader/prism-autoloader.min.js');
		}).then(function () {
			if (!window.Prism) return;
			Prism.plugins.autoloader.languages_path = 'assets/vendor/prism/components/';
			codes.forEach(function (el) {
				try { Prism.highlightElement(el); } catch (e) {}
			});
		}).catch(function () {});
	}

	function paintMermaid() {
		var nodes = output.querySelectorAll('pre.mermaid');
		if (!nodes.length) return Promise.resolve();
		return loadAsset('js', 'assets/vendor/mermaid/mermaid.min.js').then(function () {
			if (typeof mermaid === 'undefined') return;
			nodes.forEach(function (pre) {
				var raw = pre.getAttribute('data-mermaid-raw');
				if (raw === null) {
					raw = pre.textContent || '';
					pre.setAttribute('data-mermaid-raw', raw);
				}
				pre.removeAttribute('data-processed');
				pre.textContent = String(raw).replace(/\\\|/g, '#124;');
			});
			mermaid.initialize({
				startOnLoad: false,
				theme: DARK[resolvedTheme()] ? 'dark' : 'default',
				securityLevel: 'loose',
				fontFamily: font
			});
			return mermaid.run({ nodes: Array.prototype.slice.call(nodes) });
		}).catch(function () {});
	}

	function show(file) {
		var text = file && typeof file.content === 'string' ? file.content : '';
		if (file && file.name) document.title = file.name;
		empty.classList.toggle('is-hidden', text.length > 0);
		output.innerHTML = text ? renderMarkdown(text) : '';
		paintMath();
		paintCode();
		paintMermaid();
	}

	dirBtn.addEventListener('click', function () {
		dir = dir === 'rtl' ? 'ltr' : 'rtl';
		storageSet(DIR_KEY, dir);
		applyChrome();
	});

	schemeBtn.addEventListener('click', function () {
		var now = resolvedTheme();
		theme = PAIR[now] || (DARK[now] ? 'karnoweb' : 'karnoweb-dark');
		storageSet(THEME_KEY, theme);
		applyChrome();
		paintMermaid();
	});

	settingsBtn.addEventListener('click', function () {
		if (typeof dialog.showModal === 'function') dialog.showModal();
	});

	dialog.addEventListener('change', function () {
		font = fontInput.value;
		size = String(Math.min(28, Math.max(14, Number(sizeInput.value) || 17)));
		theme = themeInput.value || 'system';
		storageSet(FONT_KEY, font);
		storageSet(SIZE_KEY, size);
		storageSet(THEME_KEY, theme);
		applyChrome();
		paintMermaid();
	});

	applyChrome();
	window.rtlmdPreviewOpen = show;
})();
