import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import * as path from 'path';
import { fileScanner } from './electron/fileScanner';
import { thumbnailGenerator } from './electron/thumbnailGenerator';
import { tagManager } from './electron/tagManager';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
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
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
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

ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openDirectory'],
  });
  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }
  return result.filePaths[0];
});

ipcMain.handle('scan-images', async (_event, folderPath: string) => {
  return await fileScanner.scanFolder(folderPath);
});

ipcMain.handle('generate-thumbnail', async (_event, imagePath: string, libraryPath: string) => {
  return await thumbnailGenerator.generate(imagePath, libraryPath);
});

ipcMain.handle('get-thumbnail', async (_event, imagePath: string, libraryPath: string) => {
  return await thumbnailGenerator.getThumbnailPath(imagePath, libraryPath);
});

ipcMain.handle('load-tags', async (_event, libraryPath: string) => {
  return await tagManager.loadTags(libraryPath);
});

ipcMain.handle('save-tags', async (_event, libraryPath: string, tags: Record<string, string[]>) => {
  return await tagManager.saveTags(libraryPath, tags);
});

ipcMain.handle('add-tag', async (_event, libraryPath: string, imagePath: string, tag: string) => {
  return await tagManager.addTag(libraryPath, imagePath, tag);
});

ipcMain.handle('remove-tag', async (_event, libraryPath: string, imagePath: string, tag: string) => {
  return await tagManager.removeTag(libraryPath, imagePath, tag);
});

ipcMain.handle('get-all-tags', async (_event, libraryPath: string) => {
  return await tagManager.getAllTags(libraryPath);
});
