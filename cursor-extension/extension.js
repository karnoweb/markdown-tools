'use strict';

const fs = require('fs');
const os = require('os');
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

function wholeRange(document) {
	return new vscode.Range(
		document.positionAt(0),
		document.positionAt(document.getText().length)
	);
}

async function replaceTextDocument(document, content) {
	if (document.getText() === content) return;
	const edit = new vscode.WorkspaceEdit();
	edit.replace(document.uri, wholeRange(document), content);
	await vscode.workspace.applyEdit(edit);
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
	this.root = root;
	this.disposed = false;
	this.ready = false;
	this.allowed = new Set([host.normalizePath(document.uri.fsPath)]);
	this.chain = Promise.resolve();
	this.ignoreDisk = false;
	this.onEdit = arguments[3];
	const session = this;

	webviewPanel.webview.options = {
		enableScripts: true,
		localResourceRoots: [vscode.Uri.file(root)]
	};

	const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
	const base = webviewPanel.webview.asWebviewUri(vscode.Uri.file(root)).toString();
	webviewPanel.webview.html = host.buildWebviewHtml(indexHtml, base, webviewPanel.webview.cspSource);

	this.msgSub = webviewPanel.webview.onDidReceiveMessage(function (msg) {
		session.onMessage(msg);
	});
	try {
		this.watcher = fs.watch(document.uri.fsPath, { persistent: false }, function () {
			session.enqueue(function () { return session.reloadFromDisk(); });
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
	if (this.ignoreDisk || this.disposed) return;
	const text = await readUtf8(this.document.uri);
	if (text === this.document.content) return;
	this.document.content = text;
	this.document.saved = text;
	this.postOpen();
};

EditorSession.prototype.enqueue = function (fn) {
	const run = this.chain.then(fn, fn);
	this.chain = run.then(function () {}, function () {});
	return run;
};

EditorSession.prototype.send = function (msg) {
	if (this.disposed) return;
	this.webview.postMessage(msg);
};

EditorSession.prototype.reply = function (id, body, error, errorName) {
	const msg = { type: 'response', id: id, body: body || null };
	if (error) {
		msg.error = String(error);
		if (errorName) msg.errorName = errorName;
	}
	this.send(msg);
};

EditorSession.prototype.postOpen = function () {
	this.send({
		type: 'open-file',
		file: {
			path: this.document.uri.fsPath,
			name: fileBaseName(this.document.uri.fsPath),
			content: this.document.content || ''
		}
	});
};

EditorSession.prototype.allow = function (fsPath) {
	this.allowed.add(host.normalizePath(fsPath));
};

EditorSession.prototype.isAllowed = function (fsPath) {
	return this.allowed.has(host.normalizePath(fsPath));
};

EditorSession.prototype.writePath = async function (fsPath, content) {
	const uri = vscode.Uri.file(fsPath);
	const text = typeof content === 'string' ? content : '';
	if (uri.fsPath === this.document.uri.fsPath) {
		this.document.content = text;
		this.ignoreDisk = true;
		try {
			await writeUtf8(uri, text);
			this.document.saved = text;
			await vscode.commands.executeCommand('workbench.action.files.save');
		} finally {
			const session = this;
			setTimeout(function () { session.ignoreDisk = false; }, 400);
		}
		return;
	}
	const open = vscode.workspace.textDocuments.find(function (doc) {
		return doc.uri.fsPath === uri.fsPath && typeof doc.getText === 'function';
	});
	if (open && typeof open.save === 'function') {
		await replaceTextDocument(open, text);
		if (open.isDirty) await open.save();
		return;
	}
	await writeUtf8(uri, text);
};

EditorSession.prototype.onMessage = function (msg) {
	const session = this;
	if (!msg || typeof msg !== 'object') return;
	if (msg.type === 'ready') {
		this.ready = true;
		this.postOpen();
		return;
	}
	if (msg.type === 'edit') {
		if (typeof msg.content !== 'string') return;
		this.enqueue(async function () {
			if (msg.content === session.document.content) return;
			session.document.content = msg.content;
			if (typeof session.onEdit === 'function') session.onEdit(session.document);
		});
		return;
	}
	if (msg.type === 'save') {
		this.enqueue(async function () {
			try {
				if (!msg.path || !session.isAllowed(msg.path)) {
					session.reply(msg.id, null, 'Save path is not an opened Markdown file');
					return;
				}
				await session.writePath(msg.path, msg.content);
				session.reply(msg.id, true);
			} catch (err) {
				session.reply(msg.id, null, err && err.message ? err.message : String(err));
			}
		});
		return;
	}
	if (msg.type === 'read') {
		this.enqueue(async function () {
			try {
				if (!msg.path || !session.isAllowed(msg.path)) {
					session.reply(msg.id, null, 'Read path is not allowed');
					return;
				}
				const bytes = await vscode.workspace.fs.readFile(vscode.Uri.file(msg.path));
				session.reply(msg.id, { content: Buffer.from(bytes).toString('utf8'), path: msg.path });
			} catch (err) {
				session.reply(msg.id, null, err && err.message ? err.message : String(err));
			}
		});
		return;
	}
	if (msg.type === 'open-dialog') {
		this.enqueue(async function () {
			try {
				const picked = await vscode.window.showOpenDialog({
					canSelectMany: true,
					canSelectFiles: true,
					canSelectFolders: false,
					filters: { Markdown: ['md', 'markdown', 'mdown', 'mkd', 'mkdn'] },
					openLabel: 'Open in Markdown Tools'
				});
				if (!picked || !picked.length) {
					session.reply(msg.id, { files: [], canceled: true });
					return;
				}
				const files = [];
				for (let i = 0; i < picked.length; i++) {
					const fsPath = picked[i].fsPath;
					if (!MD_EXT.test(fsPath)) continue;
					const bytes = await vscode.workspace.fs.readFile(picked[i]);
					session.allow(fsPath);
					files.push({
						path: fsPath,
						name: fileBaseName(fsPath),
						content: Buffer.from(bytes).toString('utf8')
					});
				}
				session.reply(msg.id, { files: files });
			} catch (err) {
				session.reply(msg.id, null, err && err.message ? err.message : String(err));
			}
		});
		return;
	}
	if (msg.type === 'save-as') {
		this.enqueue(async function () {
			try {
				const suggested = msg.suggested && MD_EXT.test(msg.suggested) ? msg.suggested : 'document.md';
				const target = await vscode.window.showSaveDialog({
					defaultUri: vscode.Uri.file(path.join(path.dirname(session.document.uri.fsPath), suggested)),
					filters: { Markdown: ['md', 'markdown'] },
					saveLabel: 'Save Markdown'
				});
				if (!target) {
					session.reply(msg.id, null, 'aborted', 'AbortError');
					return;
				}
				session.allow(target.fsPath);
				session.reply(msg.id, { path: target.fsPath });
			} catch (err) {
				session.reply(msg.id, null, err && err.message ? err.message : String(err));
			}
		});
		return;
	}
	if (msg.type === 'download') {
		this.enqueue(async function () {
			try {
				const filename = path.basename(String(msg.filename || 'download'));
				const target = await vscode.window.showSaveDialog({
					defaultUri: vscode.Uri.file(path.join(path.dirname(session.document.uri.fsPath), filename)),
					saveLabel: 'Export'
				});
				if (!target) return;
				const buf = Buffer.from(String(msg.base64 || ''), 'base64');
				await vscode.workspace.fs.writeFile(target, buf);
				vscode.window.showInformationMessage('Exported ' + path.basename(target.fsPath));
			} catch (err) {
				vscode.window.showErrorMessage('Export failed: ' + (err && err.message ? err.message : String(err)));
			}
		});
		return;
	}
	if (msg.type === 'print-html') {
		this.enqueue(async function () {
			try {
				const html = typeof msg.html === 'string' ? msg.html : '';
				const file = path.join(os.tmpdir(), 'rtlmd-print-' + Date.now() + '.html');
				await fs.promises.writeFile(file, html, 'utf8');
				await vscode.env.openExternal(vscode.Uri.file(file));
				vscode.window.showInformationMessage('Print page opened in the browser. Use Print, then Save as PDF.');
			} catch (err) {
				vscode.window.showErrorMessage('PDF export failed: ' + (err && err.message ? err.message : String(err)));
			}
		});
	}
};

function activate(context) {
	const root = appRoot();
	if (!root) {
		vscode.window.showErrorMessage('Markdown Tools could not find index.html. Set rtlmd.appRoot to the app folder.');
	}

	const changes = new vscode.EventEmitter();
	context.subscriptions.push(changes);
	const provider = {
		onDidChangeCustomDocument: changes.event,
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
			new EditorSession(document, webviewPanel, resolved, function (doc) {
				changes.fire({ document: doc });
			});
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
