'use strict';

const fs = require('fs');
const path = require('path');

function normalizePath(filePath) {
	return String(filePath || '').replace(/\\/g, '/').toLowerCase();
}

function findAppRoot(extensionPath, configured) {
	const candidates = [];
	if (configured) candidates.push(configured);
	if (extensionPath) {
		candidates.push(path.resolve(extensionPath, '..'));
		try {
			candidates.push(path.resolve(fs.realpathSync(extensionPath), '..'));
		} catch (e) { /* ignore */ }
	}
	for (let i = 0; i < candidates.length; i++) {
		const root = candidates[i];
		if (!root) continue;
		if (fs.existsSync(path.join(root, 'index.html')) &&
			fs.existsSync(path.join(root, 'preview.html')) &&
			fs.existsSync(path.join(root, 'app', 'js', 'rtlmd.bundle.js'))) {
			return root;
		}
	}
	return '';
}

function bridgeScript() {
	return [
		'(function () {',
		'	var vscode = acquireVsCodeApi();',
		'	var pending = [];',
		'	var handler = null;',
		'	Object.defineProperty(window, "rtlmdPreviewOpen", {',
		'		configurable: true,',
		'		get: function () { return handler; },',
		'		set: function (fn) {',
		'			handler = fn;',
		'			while (pending.length && typeof handler === "function") handler(pending.shift());',
		'		}',
		'	});',
		'	window.addEventListener("message", function (event) {',
		'		var msg = event.data;',
		'		if (!msg || msg.type !== "open-file" || !msg.file) return;',
		'		if (typeof handler === "function") handler(msg.file);',
		'		else pending.push(msg.file);',
		'	});',
		'	vscode.postMessage({ type: "ready" });',
		'})();'
	].join('\n');
}

function escapeAttr(value) {
	return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function buildWebviewHtml(indexHtml, baseHref, cspSource) {
	const base = escapeAttr(String(baseHref || '').replace(/\/?$/, '/'));
	const policy = [
		"default-src 'none'",
		"img-src " + cspSource + " data: blob: https: http:",
		"media-src " + cspSource + " data: blob:",
		"font-src " + cspSource + " data:",
		"style-src " + cspSource + " 'unsafe-inline'",
		"script-src " + cspSource + " 'unsafe-inline' 'wasm-unsafe-eval'",
		"worker-src blob:",
		"connect-src " + cspSource + " blob: data:"
	].join('; ');
	const inject = [
		'<base href="' + base + '">',
		'<meta http-equiv="Content-Security-Policy" content="' + escapeAttr(policy) + '">',
		'<script>',
		bridgeScript(),
		'</script>'
	].join('\n');
	if (!/<head>/i.test(indexHtml)) {
		throw new Error('index.html has no <head>');
	}
	return indexHtml.replace(/<head>/i, '<head>\n' + inject + '\n');
}

module.exports = {
	normalizePath: normalizePath,
	findAppRoot: findAppRoot,
	bridgeScript: bridgeScript,
	buildWebviewHtml: buildWebviewHtml
};
