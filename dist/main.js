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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path = __importStar(require("path"));
const fs = __importStar(require("fs/promises"));
const fs_1 = require("fs");
const sharp_1 = __importDefault(require("sharp"));
const crypto_1 = __importDefault(require("crypto"));
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
const CONFIG_FILE = '.piccollector.json';
const THUMBNAIL_CACHE_DIR = '.piccollector-cache';
let mainWindow = null;
function createWindow() {
    mainWindow = new electron_1.BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
        title: 'PicCollector - 图片收藏管理器'
    });
    const isDev = !electron_1.app.isPackaged;
    if (isDev) {
        mainWindow.loadURL('http://localhost:3000');
        mainWindow.webContents.openDevTools();
    }
    else {
        mainWindow.loadFile(path.join(__dirname, './renderer/index.html'));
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
        properties: ['openDirectory']
    });
    if (!result.canceled && result.filePaths.length > 0) {
        return result.filePaths[0];
    }
    return null;
});
async function scanDirectory(dirPath, basePath, progressCallback, totalFiles, processedFiles) {
    const images = [];
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        if (entry.isDirectory()) {
            const subImages = await scanDirectory(fullPath, basePath, progressCallback, totalFiles, processedFiles);
            images.push(...subImages);
        }
        else if (entry.isFile()) {
            const ext = path.extname(entry.name).toLowerCase();
            if (IMAGE_EXTENSIONS.includes(ext)) {
                totalFiles.count++;
            }
        }
    }
    for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        if (entry.isFile()) {
            const ext = path.extname(entry.name).toLowerCase();
            if (IMAGE_EXTENSIONS.includes(ext)) {
                try {
                    const stats = await fs.stat(fullPath);
                    const metadata = await (0, sharp_1.default)(fullPath).metadata();
                    const id = crypto_1.default
                        .createHash('md5')
                        .update(fullPath)
                        .digest('hex');
                    const image = {
                        id,
                        filePath: fullPath,
                        fileName: entry.name,
                        fileSize: stats.size,
                        width: metadata.width || 0,
                        height: metadata.height || 0,
                        mimeType: metadata.format || '',
                        tags: [],
                        addedAt: Date.now()
                    };
                    images.push(image);
                    processedFiles.count++;
                    progressCallback({
                        current: processedFiles.count,
                        total: totalFiles.count,
                        fileName: entry.name
                    });
                }
                catch (error) {
                    console.error(`Error processing ${fullPath}:`, error);
                }
            }
        }
    }
    return images;
}
electron_1.ipcMain.handle('scan-images', async (_, folderPath) => {
    const cacheDir = path.join(folderPath, THUMBNAIL_CACHE_DIR);
    if (!(0, fs_1.existsSync)(cacheDir)) {
        await fs.mkdir(cacheDir, { recursive: true });
    }
    const totalFiles = { count: 0 };
    const processedFiles = { count: 0 };
    const images = await scanDirectory(folderPath, folderPath, (progress) => {
        mainWindow?.webContents.send('scan-progress', progress);
    }, totalFiles, processedFiles);
    const tagData = await loadTagsFromFile(folderPath);
    images.forEach((img) => {
        img.tags = tagData.images[img.id] || [];
    });
    await saveConfig({
        libraryPath: folderPath,
        thumbnailSize: 200
    });
    return images;
});
electron_1.ipcMain.handle('get-thumbnail', async (_, image, libraryPath) => {
    const cacheDir = path.join(libraryPath, THUMBNAIL_CACHE_DIR);
    const thumbnailPath = path.join(cacheDir, `${image.id}.webp`);
    if ((0, fs_1.existsSync)(thumbnailPath)) {
        return thumbnailPath;
    }
    try {
        await (0, sharp_1.default)(image.filePath)
            .resize(300, 300, {
            fit: 'inside',
            withoutEnlargement: true
        })
            .webp({ quality: 80 })
            .toFile(thumbnailPath);
        return thumbnailPath;
    }
    catch (error) {
        console.error('Error generating thumbnail:', error);
        return image.filePath;
    }
});
async function loadTagsFromFile(libraryPath) {
    const configPath = path.join(libraryPath, CONFIG_FILE);
    try {
        if ((0, fs_1.existsSync)(configPath)) {
            const content = await fs.readFile(configPath, 'utf-8');
            const data = JSON.parse(content);
            return {
                images: data.images || {},
                allTags: data.allTags || []
            };
        }
    }
    catch (error) {
        console.error('Error loading tags:', error);
    }
    return {
        images: {},
        allTags: []
    };
}
electron_1.ipcMain.handle('load-tags', async (_, libraryPath) => {
    return loadTagsFromFile(libraryPath);
});
electron_1.ipcMain.handle('save-tags', async (_, libraryPath, tagData) => {
    const configPath = path.join(libraryPath, CONFIG_FILE);
    try {
        await fs.writeFile(configPath, JSON.stringify(tagData, null, 2));
        return true;
    }
    catch (error) {
        console.error('Error saving tags:', error);
        return false;
    }
});
async function saveConfig(config) {
    const configPath = path.join(electron_1.app.getPath('userData'), 'config.json');
    try {
        await fs.mkdir(path.dirname(configPath), { recursive: true });
        await fs.writeFile(configPath, JSON.stringify(config, null, 2));
    }
    catch (error) {
        console.error('Error saving config:', error);
    }
}
electron_1.ipcMain.handle('get-config', async () => {
    const configPath = path.join(electron_1.app.getPath('userData'), 'config.json');
    try {
        if ((0, fs_1.existsSync)(configPath)) {
            const content = await fs.readFile(configPath, 'utf-8');
            return JSON.parse(content);
        }
    }
    catch (error) {
        console.error('Error loading config:', error);
    }
    return {
        libraryPath: null,
        thumbnailSize: 200
    };
});
electron_1.ipcMain.handle('save-config', async (_, config) => {
    await saveConfig(config);
    return true;
});
