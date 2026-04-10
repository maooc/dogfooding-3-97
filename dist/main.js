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
const crypto = __importStar(require("crypto"));
const sharp_1 = __importDefault(require("sharp"));
const types_1 = require("./types");
let mainWindow = null;
let currentFolder = null;
const DATA_FILE_NAME = '.piccollector.json';
const THUMBNAIL_DIR = '.piccollector_thumbnails';
function createWindow() {
    mainWindow = new electron_1.BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1000,
        minHeight: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
        titleBarStyle: 'hiddenInset',
    });
    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadURL('http://localhost:8080');
    }
    else {
        mainWindow.loadFile(path.join(__dirname, 'index.html'));
    }
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}
electron_1.app.whenReady().then(createWindow);
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
    }
});
electron_1.app.on('activate', () => {
    if (mainWindow === null) {
        createWindow();
    }
});
electron_1.ipcMain.handle('select-folder', async () => {
    const result = await electron_1.dialog.showOpenDialog(mainWindow, {
        properties: ['openDirectory'],
        title: '选择图片库文件夹',
    });
    if (!result.canceled && result.filePaths.length > 0) {
        currentFolder = result.filePaths[0];
        return currentFolder;
    }
    return null;
});
electron_1.ipcMain.handle('get-current-folder', () => currentFolder);
function generateImageId(filePath) {
    return crypto.createHash('md5').update(filePath).digest('hex');
}
function getThumbnailDir(folderPath) {
    return path.join(folderPath, THUMBNAIL_DIR);
}
function getThumbnailPath(imagePath, folderPath, size) {
    const thumbnailDir = getThumbnailDir(folderPath);
    const imageId = generateImageId(imagePath);
    return path.join(thumbnailDir, `${imageId}_${size}.webp`);
}
electron_1.ipcMain.on('get-thumbnail-path', (event, imagePath, size) => {
    if (!currentFolder) {
        event.returnValue = '';
        return;
    }
    event.returnValue = getThumbnailPath(imagePath, currentFolder, size);
});
electron_1.ipcMain.handle('generate-thumbnail', async (_event, imagePath, size) => {
    if (!currentFolder)
        throw new Error('No folder selected');
    const thumbnailPath = getThumbnailPath(imagePath, currentFolder, size);
    const thumbnailSize = types_1.THUMBNAIL_SIZES[size];
    try {
        await fs.access(thumbnailPath);
        return thumbnailPath;
    }
    catch {
    }
    const thumbnailDir = getThumbnailDir(currentFolder);
    await fs.mkdir(thumbnailDir, { recursive: true });
    await (0, sharp_1.default)(imagePath)
        .resize(thumbnailSize, thumbnailSize, {
        fit: 'cover',
        position: 'center',
    })
        .webp({ quality: 85 })
        .toFile(thumbnailPath);
    return thumbnailPath;
});
async function scanFolder(folderPath, onProgress) {
    const images = [];
    async function scanDir(dir) {
        const entries = await fs.readdir(dir, { withFileTypes: true });
        const validEntries = entries.filter(entry => {
            if (entry.name.startsWith('.'))
                return false;
            if (entry.isDirectory() && entry.name === THUMBNAIL_DIR)
                return false;
            return true;
        });
        const filePaths = [];
        for (const entry of validEntries) {
            const fullPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                await scanDir(fullPath);
            }
            else {
                const ext = path.extname(entry.name).toLowerCase();
                if (types_1.SUPPORTED_EXTENSIONS.includes(ext)) {
                    filePaths.push(fullPath);
                }
            }
        }
        const totalFiles = filePaths.length;
        for (let i = 0; i < filePaths.length; i++) {
            const filePath = filePaths[i];
            try {
                const stats = await fs.stat(filePath);
                const ext = path.extname(filePath).toLowerCase();
                let width = 0;
                let height = 0;
                try {
                    const metadata = await (0, sharp_1.default)(filePath).metadata();
                    width = metadata.width || 0;
                    height = metadata.height || 0;
                }
                catch {
                }
                const imageInfo = {
                    id: generateImageId(filePath),
                    path: filePath,
                    filename: path.basename(filePath),
                    extension: ext,
                    size: stats.size,
                    modifiedTime: stats.mtime.getTime(),
                    thumbnailPath: getThumbnailPath(filePath, folderPath, 'medium'),
                    width,
                    height,
                };
                images.push(imageInfo);
                if (onProgress) {
                    onProgress(i + 1, totalFiles, filePath);
                }
            }
            catch (error) {
                console.error(`Error processing ${filePath}:`, error);
            }
        }
    }
    await scanDir(folderPath);
    return images;
}
electron_1.ipcMain.handle('scan-library', async (_event, folderPath) => {
    currentFolder = folderPath;
    const images = await scanFolder(folderPath, (current, total, currentFile) => {
        if (mainWindow) {
            mainWindow.webContents.send('scan-progress', {
                current,
                total,
                currentFile: path.basename(currentFile),
            });
        }
    });
    let tags = {};
    const dataFilePath = path.join(folderPath, DATA_FILE_NAME);
    try {
        const existingData = await fs.readFile(dataFilePath, 'utf-8');
        const libraryData = JSON.parse(existingData);
        tags = libraryData.tags || {};
    }
    catch {
    }
    const libraryData = {
        version: '1.0.0',
        images,
        tags,
        scanTime: Date.now(),
    };
    await fs.writeFile(dataFilePath, JSON.stringify(libraryData, null, 2));
    return libraryData;
});
electron_1.ipcMain.handle('load-library', async (_event, folderPath) => {
    currentFolder = folderPath;
    const dataFilePath = path.join(folderPath, DATA_FILE_NAME);
    try {
        const data = await fs.readFile(dataFilePath, 'utf-8');
        const libraryData = JSON.parse(data);
        return libraryData;
    }
    catch {
        return null;
    }
});
electron_1.ipcMain.handle('save-tags', async (_event, folderPath, imageId, tags) => {
    const dataFilePath = path.join(folderPath, DATA_FILE_NAME);
    let libraryData;
    try {
        const data = await fs.readFile(dataFilePath, 'utf-8');
        libraryData = JSON.parse(data);
    }
    catch {
        throw new Error('Library data not found');
    }
    libraryData.tags[imageId] = tags;
    await fs.writeFile(dataFilePath, JSON.stringify(libraryData, null, 2));
});
electron_1.ipcMain.handle('remove-tag', async (_event, folderPath, imageId, tag) => {
    const dataFilePath = path.join(folderPath, DATA_FILE_NAME);
    let libraryData;
    try {
        const data = await fs.readFile(dataFilePath, 'utf-8');
        libraryData = JSON.parse(data);
    }
    catch {
        throw new Error('Library data not found');
    }
    if (libraryData.tags[imageId]) {
        libraryData.tags[imageId] = libraryData.tags[imageId].filter(t => t !== tag);
        if (libraryData.tags[imageId].length === 0) {
            delete libraryData.tags[imageId];
        }
        await fs.writeFile(dataFilePath, JSON.stringify(libraryData, null, 2));
    }
});
electron_1.ipcMain.handle('open-image', async (_event, imagePath) => {
    await electron_1.shell.openPath(imagePath);
});
electron_1.ipcMain.handle('reveal-in-finder', async (_event, imagePath) => {
    await electron_1.shell.showItemInFolder(imagePath);
});
//# sourceMappingURL=main.js.map