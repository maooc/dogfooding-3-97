"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path = __importStar(require("path"));
const fileScanner_1 = require("./electron/fileScanner");
const thumbnailGenerator_1 = require("./electron/thumbnailGenerator");
const tagManager_1 = require("./electron/tagManager");
let mainWindow = null;
function createWindow() {
    mainWindow = new electron_1.BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
        titleBarStyle: 'hiddenInset',
        trafficLightPosition: { x: 15, y: 15 },
    });
    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    }
    else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}
electron_1.app.whenReady().then(() => {
    createWindow();
    electron_1.app.on('activate', () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
    }
});
electron_1.ipcMain.handle('select-folder', async () => {
    const result = await electron_1.dialog.showOpenDialog(mainWindow, {
        properties: ['openDirectory'],
    });
    if (result.canceled || result.filePaths.length === 0) {
        return null;
    }
    return result.filePaths[0];
});
electron_1.ipcMain.handle('scan-images', async (_event, folderPath) => {
    return await fileScanner_1.fileScanner.scanFolder(folderPath);
});
electron_1.ipcMain.handle('generate-thumbnail', async (_event, imagePath, libraryPath) => {
    return await thumbnailGenerator_1.thumbnailGenerator.generate(imagePath, libraryPath);
});
electron_1.ipcMain.handle('get-thumbnail', async (_event, imagePath, libraryPath) => {
    return await thumbnailGenerator_1.thumbnailGenerator.getThumbnailPath(imagePath, libraryPath);
});
electron_1.ipcMain.handle('load-tags', async (_event, libraryPath) => {
    return await tagManager_1.tagManager.loadTags(libraryPath);
});
electron_1.ipcMain.handle('save-tags', async (_event, libraryPath, tags) => {
    return await tagManager_1.tagManager.saveTags(libraryPath, tags);
});
electron_1.ipcMain.handle('add-tag', async (_event, libraryPath, imagePath, tag) => {
    return await tagManager_1.tagManager.addTag(libraryPath, imagePath, tag);
});
electron_1.ipcMain.handle('remove-tag', async (_event, libraryPath, imagePath, tag) => {
    return await tagManager_1.tagManager.removeTag(libraryPath, imagePath, tag);
});
electron_1.ipcMain.handle('get-all-tags', async (_event, libraryPath) => {
    return await tagManager_1.tagManager.getAllTags(libraryPath);
});
