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

const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const html = host.buildWebviewHtml(indexHtml, 'https://example.test/rtlmd/', 'vscode-webview:');
const checks = [
	html.indexOf('<base href="https://example.test/rtlmd/">') === html.indexOf('<base'),
	html.indexOf('window.rtlmdDesktop') > 0,
	html.indexOf('acquireVsCodeApi') > 0,
	html.indexOf('showSaveFilePicker') > 0,
	html.indexOf('id="textbox"') > 0,
	html.indexOf('app/js/rtlmd.bundle.js') > 0,
	html.indexOf('<head>') < html.indexOf('window.rtlmdDesktop'),
	html.indexOf('window.rtlmdDesktop') < html.indexOf('rtlmd.bundle.js'),
	host.bridgeScript().indexOf('</script>') === -1,
	host.normalizePath('C:\\A\\B.md') === 'c:/a/b.md'
];
checks.forEach(function (ok, i) {
	if (!ok) {
		console.error('check failed: ' + i);
		process.exit(1);
	}
});
console.log('selfcheck ok ' + root);
