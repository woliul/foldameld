// preload.js

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    openDirectory: () => ipcRenderer.invoke('dialog:openDirectory'),
    tidyFolder: (folderPath) => ipcRenderer.send('folder:tidy', folderPath),
    onTidyComplete: (callback) => ipcRenderer.on('folder:tidy:complete', callback),
});