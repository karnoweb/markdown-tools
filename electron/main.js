const { app, BrowserWindow, shell, dialog, ipcMain } = require('electron');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const APP_ROOT = path.join(__dirname, '..');
const MD_EXT = /\.(md|markdown|mdown|mkd|mkdn)$/i;
const APP_USER_MODEL_ID = 'ir.karnoweb.markdown-tools';

let mainWindow = null;
const fileOpenQueue = [];

/* Security: the renderer only ever needs write access to a file it (or the user, via a
   native Open dialog / file-association / double-click) already read through this main
   process. `rtlmd:save-file` must refuse any path that was never opened this way — this
   is a defense-in-depth boundary so that even if the renderer were ever compromised (e.g.
   by a future XSS bug in the Markdown preview), it cannot use the exposed saveFile() API
   to write arbitrary files elsewhere on disk. */
const allowedWritePaths = new Set();

function markPathWritable(absPath) {
	allowedWritePaths.add(absPath.toLowerCase());
}

function isPathWritable(absPath) {
	return allowedWritePaths.has(absPath.toLowerCase());
}

if (process.platform === 'win32') {
	app.setAppUserModelId(APP_USER_MODEL_ID);
}

function isMarkdownPath(filePath) {
	return typeof filePath === 'string' && MD_EXT.test(filePath);
}

function normalizeIncomingPath(raw) {
	if (!raw || typeof raw !== 'string') return '';
	let value = raw.trim().replace(/^"+|"+$/g, '');
	if (!value || value.startsWith('-')) return '';
	if (/\.exe$/i.test(value) && !MD_EXT.test(value)) return '';
	return value;
}

function collectMarkdownPaths(argv) {
	const seen = new Set();
	const paths = [];

	function add(rawPath) {
		const cleaned = normalizeIncomingPath(rawPath);
		if (!cleaned || !isMarkdownPath(cleaned)) return;
		const abs = path.isAbsolute(cleaned)
			? path.normalize(cleaned)
			: path.resolve(cleaned);
		const key = abs.toLowerCase();
		if (seen.has(key)) return;
		if (!fs.existsSync(abs)) return;
		seen.add(key);
		paths.push(abs);
	}

	(argv || []).forEach(add);

	if (!paths.length && process.platform === 'win32') {
		for (let i = (argv || []).length - 1; i >= 0; i--) {
			add(argv[i]);
			if (paths.length) break;
		}
	}

	return paths;
}

function enqueueMarkdownFile(filePath) {
	if (!isMarkdownPath(filePath)) return;
	const abs = path.resolve(filePath);
	if (fileOpenQueue.indexOf(abs) !== -1) return;
	fileOpenQueue.push(abs);
	processFileQueue();
}

function readMarkdownFile(filePath) {
	const abs = path.resolve(filePath);
	const content = fs.readFileSync(abs, 'utf8');
	const base = path.basename(abs, path.extname(abs));
	/* This is the single choke point every open flow (dialog, file association,
	   double-click, second-instance) goes through — so marking it writable here covers
	   every legitimate case where the renderer later asks to save this same path. */
	markPathWritable(abs);
	return { path: abs, content: content, name: base };
}

function sendOpenFile(payload) {
	if (!mainWindow || mainWindow.isDestroyed()) return;
	mainWindow.webContents.send('rtlmd:open-file', payload);
}

function processFileQueue() {
	if (!mainWindow || mainWindow.isDestroyed()) return;
	if (mainWindow.webContents.isLoading()) return;

	while (fileOpenQueue.length) {
		const fp = fileOpenQueue.shift();
		try {
			sendOpenFile(readMarkdownFile(fp));
		} catch (err) {
			dialog.showErrorBox(
				'Could not open file',
				fp + '\n\n' + (err && err.message ? err.message : String(err))
			);
		}
	}
}

function queueStartupFiles(argv) {
	collectMarkdownPaths(argv || process.argv.slice(1)).forEach(enqueueMarkdownFile);
}

function createWindow() {
	mainWindow = new BrowserWindow({
		width: 1280,
		height: 840,
		minWidth: 720,
		minHeight: 480,
		title: 'Markdown Tools',
		autoHideMenuBar: true,
		webPreferences: {
			preload: path.join(__dirname, 'preload.js'),
			contextIsolation: true,
			nodeIntegration: false,
			sandbox: true
		}
	});

	mainWindow.loadFile(path.join(APP_ROOT, 'index.html'));

	mainWindow.webContents.once('did-finish-load', function () {
		setTimeout(processFileQueue, 50);
	});

	mainWindow.webContents.setWindowOpenHandler(function (details) {
		shell.openExternal(details.url);
		return { action: 'deny' };
	});

	mainWindow.on('closed', function () {
		mainWindow = null;
	});
}

function dialogParent() {
	return mainWindow && !mainWindow.isDestroyed() ? mainWindow : null;
}

/* Electron does not show window.prompt, and with sandbox:true window.confirm/alert
   often return without a dialog. These stay synchronous so existing call sites work. */
function nativeConfirm(message) {
	const opts = {
		type: 'question',
		buttons: ['OK', 'Cancel'],
		defaultId: 0,
		cancelId: 1,
		noLink: true,
		title: 'Markdown Tools',
		message: String(message || '')
	};
	const parent = dialogParent();
	const result = parent ? dialog.showMessageBoxSync(parent, opts) : dialog.showMessageBoxSync(opts);
	return result === 0;
}

function nativeAlert(message) {
	const opts = {
		type: 'info',
		buttons: ['OK'],
		noLink: true,
		title: 'Markdown Tools',
		message: String(message || '')
	};
	const parent = dialogParent();
	if (parent) dialog.showMessageBoxSync(parent, opts);
	else dialog.showMessageBoxSync(opts);
}

function windowsPrompt(message, defaultValue) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rtlmd-prompt-'));
	const outFile = path.join(dir, 'out.txt');
	const ps1 = path.join(dir, 'prompt.ps1');
	const script = [
		'Add-Type -AssemblyName System.Windows.Forms',
		'Add-Type -AssemblyName System.Drawing',
		'$form = New-Object System.Windows.Forms.Form',
		"$form.Text = 'Markdown Tools'",
		"$form.FormBorderStyle = 'FixedDialog'",
		'$form.MaximizeBox = $false',
		'$form.MinimizeBox = $false',
		"$form.StartPosition = 'CenterScreen'",
		'$form.TopMost = $true',
		'$form.ClientSize = New-Object System.Drawing.Size(460, 230)',
		"$form.Font = New-Object System.Drawing.Font('Tahoma', 10)",
		"if ($env:RTLMD_PROMPT_RTL -eq '1') {",
		"  $form.RightToLeft = 'Yes'",
		'  $form.RightToLeftLayout = $true',
		'}',
		'$label = New-Object System.Windows.Forms.TextBox',
		'$label.Multiline = $true',
		'$label.ReadOnly = $true',
		"$label.BorderStyle = 'None'",
		'$label.TabStop = $false',
		'$label.Text = $env:RTLMD_PROMPT_MSG',
		'$label.Location = New-Object System.Drawing.Point(12, 12)',
		'$label.Size = New-Object System.Drawing.Size(436, 120)',
		'$box = New-Object System.Windows.Forms.TextBox',
		'$box.Text = $env:RTLMD_PROMPT_DEFAULT',
		'$box.Location = New-Object System.Drawing.Point(12, 140)',
		'$box.Size = New-Object System.Drawing.Size(436, 24)',
		'$ok = New-Object System.Windows.Forms.Button',
		"$ok.Text = 'OK'",
		'$ok.DialogResult = [System.Windows.Forms.DialogResult]::OK',
		'$ok.Location = New-Object System.Drawing.Point(268, 180)',
		'$cancel = New-Object System.Windows.Forms.Button',
		"$cancel.Text = 'Cancel'",
		'$cancel.DialogResult = [System.Windows.Forms.DialogResult]::Cancel',
		'$cancel.Location = New-Object System.Drawing.Point(360, 180)',
		'$form.AcceptButton = $ok',
		'$form.CancelButton = $cancel',
		'$form.Controls.AddRange(@($label, $box, $ok, $cancel))',
		'$r = $form.ShowDialog()',
		'if ($r -eq [System.Windows.Forms.DialogResult]::OK) {',
		"  [IO.File]::WriteAllText($env:RTLMD_PROMPT_OUT, ('OK:' + $box.Text), (New-Object System.Text.UTF8Encoding $false))",
		'} else {',
		"  [IO.File]::WriteAllText($env:RTLMD_PROMPT_OUT, 'CANCEL', (New-Object System.Text.UTF8Encoding $false))",
		'}'
	].join('\r\n');
	fs.writeFileSync(ps1, script, 'utf8');
	try {
		execFileSync('powershell.exe', ['-NoProfile', '-STA', '-ExecutionPolicy', 'Bypass', '-File', ps1], {
			env: Object.assign({}, process.env, {
				RTLMD_PROMPT_MSG: String(message || ''),
				RTLMD_PROMPT_DEFAULT: String(defaultValue || ''),
				RTLMD_PROMPT_RTL: /[\u0590-\u08FF]/.test(String(message || '')) ? '1' : '0',
				RTLMD_PROMPT_OUT: outFile
			}),
			windowsHide: true,
			timeout: 120000
		});
		if (!fs.existsSync(outFile)) return null;
		const text = fs.readFileSync(outFile, 'utf8');
		if (text.indexOf('OK:') === 0) return text.slice(3);
		return null;
	} catch (e) {
		return null;
	} finally {
		fs.rmSync(dir, { recursive: true, force: true });
	}
}

function nativePrompt(message, defaultValue) {
	const msg = String(message || '');
	const def = String(defaultValue || '');
	if (process.platform === 'win32') return windowsPrompt(msg, def);
	if (process.platform === 'darwin') {
		try {
			const out = execFileSync('osascript', [
				'-e', 'text returned of (display dialog (system attribute "RTLMD_PROMPT_MSG") default answer (system attribute "RTLMD_PROMPT_DEFAULT") with title "Markdown Tools")'
			], {
				encoding: 'utf8',
				env: Object.assign({}, process.env, {
					RTLMD_PROMPT_MSG: msg,
					RTLMD_PROMPT_DEFAULT: def
				}),
				timeout: 120000
			});
			return String(out).replace(/\n$/, '');
		} catch (e) {
			return null;
		}
	}
	try {
		const out = execFileSync('zenity', [
			'--entry',
			'--title=Markdown Tools',
			'--text=' + msg,
			'--entry-text=' + def
		], { encoding: 'utf8', timeout: 120000 });
		return String(out).replace(/\n$/, '');
	} catch (e) {
		return null;
	}
}

ipcMain.on('rtlmd:confirm', function (event, message) {
	event.returnValue = nativeConfirm(message);
});

ipcMain.on('rtlmd:alert', function (event, message) {
	nativeAlert(message);
	event.returnValue = true;
});

ipcMain.on('rtlmd:prompt', function (event, payload) {
	const body = payload && typeof payload === 'object' ? payload : {};
	event.returnValue = nativePrompt(body.message, body.defaultValue);
});

ipcMain.handle('rtlmd:open-file-dialog', async function () {
	if (!mainWindow || mainWindow.isDestroyed()) {
		return [];
	}
	const result = await dialog.showOpenDialog(mainWindow, {
		title: 'Open Markdown',
		properties: ['openFile', 'multiSelections'],
		filters: [
			{ name: 'Markdown', extensions: ['md', 'markdown', 'mdown', 'mkd', 'mkdn'] },
			{ name: 'All files', extensions: ['*'] }
		]
	});
	if (result.canceled || !result.filePaths || !result.filePaths.length) {
		return [];
	}
	const payloads = [];
	for (let i = 0; i < result.filePaths.length; i++) {
		const fp = result.filePaths[i];
		try {
			payloads.push(readMarkdownFile(fp));
		} catch (err) {
			dialog.showErrorBox(
				'Could not open file',
				fp + '\n\n' + (err && err.message ? err.message : String(err))
			);
		}
	}
	return payloads;
});

ipcMain.handle('rtlmd:save-file', function (_event, payload) {
	if (!payload || typeof payload.path !== 'string' || !payload.path) {
		throw new Error('No file path');
	}
	const abs = path.resolve(payload.path);
	if (!isMarkdownPath(abs)) {
		throw new Error('Only Markdown files (.md, .markdown, .mdown, .mkd, .mkdn) can be saved.');
	}
	if (!isPathWritable(abs)) {
		throw new Error('This file was not opened through Markdown Tools; refusing to write to it.');
	}
	const content = typeof payload.content === 'string' ? payload.content : '';
	fs.writeFileSync(abs, content, 'utf8');
	return { path: abs, savedAt: Date.now() };
});

const gotLock = app.requestSingleInstanceLock({ appId: APP_USER_MODEL_ID });
if (!gotLock) {
	app.quit();
} else {
	app.on('second-instance', function (_event, commandLine) {
		if (mainWindow) {
			if (mainWindow.isMinimized()) mainWindow.restore();
			mainWindow.focus();
		}
		queueStartupFiles(Array.isArray(commandLine) ? commandLine : []);
	});

	app.on('open-file', function (event, filePath) {
		event.preventDefault();
		enqueueMarkdownFile(filePath);
	});

	app.whenReady().then(function () {
		createWindow();
		queueStartupFiles(process.argv.slice(1));
	});

	app.on('window-all-closed', function () {
		if (process.platform !== 'darwin') app.quit();
	});

	app.on('activate', function () {
		if (BrowserWindow.getAllWindows().length === 0) createWindow();
	});
}
