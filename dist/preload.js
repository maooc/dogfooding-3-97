"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const api = {
    selectFolder: () => electron_1.ipcRenderer.invoke('select-folder'),
    getCurrentFolder: () => electron_1.ipcRenderer.invoke('get-current-folder'),
    scanLibrary: (folderPath) => electron_1.ipcRenderer.invoke('scan-library', folderPath),
    onScanProgress: (callback) => {
        const handler = (_event, progress) => callback(progress);
        electron_1.ipcRenderer.on('scan-progress', handler);
        return () => electron_1.ipcRenderer.removeListener('scan-progress', handler);
    },
    loadLibrary: (folderPath) => electron_1.ipcRenderer.invoke('load-library', folderPath),
    generateThumbnail: (imagePath, size) => electron_1.ipcRenderer.invoke('generate-thumbnail', imagePath, size),
    getThumbnailPath: (imagePath, size) => electron_1.ipcRenderer.sendSync('get-thumbnail-path', imagePath, size),
    saveTags: (folderPath, imageId, tags) => electron_1.ipcRenderer.invoke('save-tags', folderPath, imageId, tags),
    removeTag: (folderPath, imageId, tag) => electron_1.ipcRenderer.invoke('remove-tag', folderPath, imageId, tag),
    openImage: (imagePath) => electron_1.ipcRenderer.invoke('open-image', imagePath),
    revealInFinder: (imagePath) => electron_1.ipcRenderer.invoke('reveal-in-finder', imagePath),
};
electron_1.contextBridge.exposeInMainWorld('electronAPI', api);
//# sourceMappingURL=preload.js.map