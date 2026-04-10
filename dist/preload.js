"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    selectFolder: () => electron_1.ipcRenderer.invoke('select-folder'),
    scanImages: (folderPath) => electron_1.ipcRenderer.invoke('scan-images', folderPath),
    getThumbnail: (image, libraryPath) => electron_1.ipcRenderer.invoke('get-thumbnail', image, libraryPath),
    loadTags: (libraryPath) => electron_1.ipcRenderer.invoke('load-tags', libraryPath),
    saveTags: (libraryPath, tagData) => electron_1.ipcRenderer.invoke('save-tags', libraryPath, tagData),
    getConfig: () => electron_1.ipcRenderer.invoke('get-config'),
    saveConfig: (config) => electron_1.ipcRenderer.invoke('save-config', config),
    onScanProgress: (callback) => {
        const handler = (_, progress) => callback(progress);
        electron_1.ipcRenderer.on('scan-progress', handler);
        return () => electron_1.ipcRenderer.removeListener('scan-progress', handler);
    }
});
