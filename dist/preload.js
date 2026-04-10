"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const api = {
    selectFolder: () => electron_1.ipcRenderer.invoke('select-folder'),
    scanImages: (folderPath) => electron_1.ipcRenderer.invoke('scan-images', folderPath),
    generateThumbnail: (imagePath, libraryPath) => electron_1.ipcRenderer.invoke('generate-thumbnail', imagePath, libraryPath),
    getThumbnail: (imagePath, libraryPath) => electron_1.ipcRenderer.invoke('get-thumbnail', imagePath, libraryPath),
    loadTags: (libraryPath) => electron_1.ipcRenderer.invoke('load-tags', libraryPath),
    saveTags: (libraryPath, tags) => electron_1.ipcRenderer.invoke('save-tags', libraryPath, tags),
    addTag: (libraryPath, imagePath, tag) => electron_1.ipcRenderer.invoke('add-tag', libraryPath, imagePath, tag),
    removeTag: (libraryPath, imagePath, tag) => electron_1.ipcRenderer.invoke('remove-tag', libraryPath, imagePath, tag),
    getAllTags: (libraryPath) => electron_1.ipcRenderer.invoke('get-all-tags', libraryPath),
};
electron_1.contextBridge.exposeInMainWorld('electronAPI', api);
