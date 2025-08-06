const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const { tidyFolder } = require('./utils');

function createWindow() {
    const mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });
    mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
    // IPC Handler for opening a directory dialog
    ipcMain.handle('dialog:openDirectory', async () => {
        const { canceled, filePaths } = await dialog.showOpenDialog({
            properties: ['openDirectory'],
        });
        if (!canceled) {
            return filePaths[0];
        }
    });

    // IPC Handler for tidying up the folder
    // IPC Handler for tidying up the folder
    ipcMain.on('folder:tidy', async (event, folderPath, rules) => {
        console.log(`Received request to tidy folder: ${folderPath} with rules:`, rules);
        const message = await tidyFolder(folderPath, rules);
        event.sender.send('folder:tidy:complete', message);
    });

    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});