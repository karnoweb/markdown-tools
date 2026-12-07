const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('rtlmdDesktop', {
	onOpenFile: function (callback) {
		if (typeof callback !== 'function') return;
		ipcRenderer.on('rtlmd:open-file', function (_event, payload) {
			callback(payload);
		});
	},
	openFileDialog: function () {
		return ipcRenderer.invoke('rtlmd:open-file-dialog');
	},
	saveFile: function (filePath, content) {
		return ipcRenderer.invoke('rtlmd:save-file', {
			path: filePath,
			content: typeof content === 'string' ? content : ''
		});
	},
	nativeConfirm: function (message) {
		return ipcRenderer.sendSync('rtlmd:confirm', String(message == null ? '' : message)) === true;
	},
	nativeAlert: function (message) {
		ipcRenderer.sendSync('rtlmd:alert', String(message == null ? '' : message));
	},
	nativePrompt: function (message, defaultValue) {
		var value = ipcRenderer.sendSync('rtlmd:prompt', {
			message: String(message == null ? '' : message),
			defaultValue: String(defaultValue == null ? '' : defaultValue)
		});
		return value == null ? null : String(value);
	}
});
