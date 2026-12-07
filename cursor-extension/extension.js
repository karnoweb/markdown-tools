'use strict';

const fs = require('fs');
const path = require('path');
const vscode = require('vscode');
const host = require('./host');

const VIEW_TYPE = 'rtlmd.markdown';
const DEFAULT_PREVIEW = 'vscode.markdown.preview.editor';
const MD_EXT = /\.(md|markdown|mdown|mkd|mkdn)$/i;

function appRoot() {
	const configured = vscode.workspace.getConfiguration('rtlmd').get('appRoot');
	return host.findAppRoot(__dirname, configured ? String(configured) : '');
}

function fileBaseName(fsPath) {
	return path.basename(fsPath).replace(/\.(md|markdown|mdown|mkd|mkdn)$/i, '');
}

function readUtf8(uri) {
	return vscode.workspace.fs.readFile(uri).then(function (bytes) {
		return Buffer.from(bytes).toString('utf8');
	});
}

function writeUtf8(uri, text) {
	return vscode.workspace.fs.writeFile(uri, Buffer.from(text, 'utf8'));
}

function EditorSession(document, webviewPanel, root) {
	this.document = document;
	this.webview = webviewPanel.webview;
	this.disposed = false;
	const session = this;

	webviewPanel.webview.options = {
		enableScripts: true,
		localResourceRoots: [vscode.Uri.file(root)]
	};

	const page = fs.readFileSync(path.join(root, 'preview.html'), 'utf8');
	const base = webviewPanel.webview.asWebviewUri(vscode.Uri.file(root)).toString();
	webviewPanel.webview.html = host.buildWebviewHtml(page, base, webviewPanel.webview.cspSource);

	this.msgSub = webviewPanel.webview.onDidReceiveMessage(function (msg) {
		if (!msg || msg.type !== 'ready' || session.disposed) return;
		session.postOpen();
	});
	try {
		this.watcher = fs.watch(document.uri.fsPath, { persistent: false }, function () {
			session.reloadFromDisk();
		});
	} catch (e) {
		this.watcher = null;
	}
	webviewPanel.onDidDispose(function () {
		session.disposed = true;
		session.msgSub.dispose();
		if (session.watcher) session.watcher.close();
	});
}

EditorSession.prototype.reloadFromDisk = async function () {
	if (this.disposed) return;
	const text = await readUtf8(this.document.uri);
	if (text === this.document.content) return;
	this.document.content = text;
	this.document.saved = text;
	this.postOpen();
};

EditorSession.prototype.postOpen = function () {
	if (this.disposed) return;
	this.webview.postMessage({
		type: 'open-file',
		file: {
			path: this.document.uri.fsPath,
			name: fileBaseName(this.document.uri.fsPath),
			content: this.document.content || ''
		}
	});
};

function activate(context) {
	const root = appRoot();
	if (!root) {
		vscode.window.showErrorMessage('Markdown Tools could not find preview.html. Set rtlmd.appRoot to the app folder.');
	}

	const provider = {
		openCustomDocument: async function (uri) {
			const content = await readUtf8(uri);
			return { uri: uri, content: content, saved: content, dispose: function () {} };
		},
		resolveCustomEditor: function (document, webviewPanel) {
			const resolved = appRoot();
			if (!resolved) {
				webviewPanel.webview.html = '<p>Markdown Tools app folder was not found.</p>';
				return;
			}
			new EditorSession(document, webviewPanel, resolved);
		},
		saveCustomDocument: async function (document) {
			await writeUtf8(document.uri, document.content || '');
			document.saved = document.content;
		},
		saveCustomDocumentAs: async function (document, destination) {
			await writeUtf8(destination, document.content || '');
		},
		revertCustomDocument: async function (document) {
			document.content = await readUtf8(document.uri);
			document.saved = document.content;
		},
		backupCustomDocument: async function (document, backupContext) {
			await writeUtf8(backupContext.destination, document.content || '');
			return {
				id: backupContext.destination.toString(),
				delete: function () {
					return vscode.workspace.fs.delete(backupContext.destination);
				}
			};
		}
	};

	const register = vscode.window.registerCustomEditorProvider;
	if (typeof register !== 'function') {
		vscode.window.showErrorMessage('Markdown Tools cannot register an editor in this Cursor build.');
	} else {
		context.subscriptions.push(register.call(vscode.window, VIEW_TYPE, provider, {
			webviewOptions: { retainContextWhenHidden: true },
			supportsMultipleEditorsPerDocument: false
		}));
	}

	context.subscriptions.push(vscode.commands.registerCommand('rtlmd.open', async function (resource) {
		const tab = vscode.window.tabGroups.activeTabGroup.activeTab;
		const input = tab && tab.input;
		let uri = null;
		if (resource && resource.fsPath) uri = resource;
		else if (typeof resource === 'string') uri = vscode.Uri.file(resource);
		else if (input && input.uri) uri = input.uri;
		else if (vscode.window.activeTextEditor) uri = vscode.window.activeTextEditor.document.uri;
		if (!uri) {
			const picked = await vscode.window.showOpenDialog({
				canSelectMany: false,
				filters: { Markdown: ['md', 'markdown', 'mdown', 'mkd', 'mkdn'] }
			});
			if (!picked || !picked[0]) return;
			uri = picked[0];
		}
		if (!MD_EXT.test(uri.fsPath)) {
			vscode.window.showErrorMessage('Markdown Tools opens .md files.');
			return;
		}
		const sameFile = input && input.uri && input.uri.toString() === uri.toString();
		const next = sameFile && input.viewType === VIEW_TYPE ? DEFAULT_PREVIEW : VIEW_TYPE;
		await vscode.commands.executeCommand('vscode.openWith', uri, next);
	}));
}

function deactivate() {}

module.exports = {
	activate: activate,
	deactivate: deactivate
};
