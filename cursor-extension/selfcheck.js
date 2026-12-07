'use strict';

const fs = require('fs');
const path = require('path');
const host = require('./host');

const root = host.findAppRoot(__dirname, '');
if (!root) {
	console.error('app root not found');
	process.exit(1);
}
if (path.resolve(root) !== path.resolve(__dirname, '..')) {
	console.error('unexpected app root: ' + root);
	process.exit(1);
}

const page = fs.readFileSync(path.join(root, 'preview.html'), 'utf8');
const html = host.buildWebviewHtml(page, 'https://example.test/rtlmd/', 'vscode-webview:');
const bridge = host.bridgeScript();
const checks = [
	html.indexOf('<base href="https://example.test/rtlmd/">') === html.indexOf('<base'),
	html.indexOf('acquireVsCodeApi') > 0,
	html.indexOf('showSaveFilePicker') === -1,
	html.indexOf('rtlmd.bundle.js') === -1,
	html.indexOf('id="output"') > 0,
	html.indexOf('app/js/preview-lite.js') > 0,
	html.indexOf('<head>') < html.indexOf('acquireVsCodeApi'),
	bridge.indexOf('</script>') === -1,
	bridge.indexOf('type: "edit"') === -1,
	host.normalizePath('C:\\A\\B.md') === 'c:/a/b.md'
];
checks.forEach(function (ok, i) {
	if (!ok) {
		console.error('check failed: ' + i);
		process.exit(1);
	}
});
console.log('selfcheck ok ' + root);
