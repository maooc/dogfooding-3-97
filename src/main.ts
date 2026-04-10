import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron';
import * as path from 'path';
import * as fs from 'fs/promises';
import * as crypto from 'crypto';
import sharp from 'sharp';
import type { ImageInfo, LibraryData, TagData, ThumbnailSize } from './types';
import { SUPPORTED_EXTENSIONS, THUMBNAIL_SIZES } from './types';

let mainWindow: BrowserWindow | null = null;
let currentFolder: string | null = null;

const DATA_FILE_NAME = '.piccollector.json';
const THUMBNAIL_DIR = '.piccollector_thumbnails';

function createWindow() {
  mainWindow = new BrowserWindow({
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
  } else {
    mainWindow.loadFile(path.join(__dirname, 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// IPC 处理程序
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openDirectory'],
    title: '选择图片库文件夹',
  });

  if (!result.canceled && result.filePaths.length > 0) {
    currentFolder = result.filePaths[0];
    return currentFolder;
  }
  return null;
});

ipcMain.handle('get-current-folder', () => currentFolder);

// 生成图片唯一ID
function generateImageId(filePath: string): string {
  return crypto.createHash('md5').update(filePath).digest('hex');
}

// 获取缩略图目录
function getThumbnailDir(folderPath: string): string {
  return path.join(folderPath, THUMBNAIL_DIR);
}

// 获取缩略图路径
function getThumbnailPath(imagePath: string, folderPath: string, size: ThumbnailSize): string {
  const thumbnailDir = getThumbnailDir(folderPath);
  const imageId = generateImageId(imagePath);
  // 统一使用 webp 格式存储缩略图以获得更好的压缩率
  return path.join(thumbnailDir, `${imageId}_${size}.webp`);
}

ipcMain.on('get-thumbnail-path', (event, imagePath: string, size: ThumbnailSize) => {
  if (!currentFolder) {
    event.returnValue = '';
    return;
  }
  event.returnValue = getThumbnailPath(imagePath, currentFolder, size);
});

// 生成缩略图
ipcMain.handle('generate-thumbnail', async (_event, imagePath: string, size: ThumbnailSize) => {
  if (!currentFolder) throw new Error('No folder selected');
  
  const thumbnailPath = getThumbnailPath(imagePath, currentFolder, size);
  const thumbnailSize = THUMBNAIL_SIZES[size];
  
  try {
    // 检查缩略图是否已存在
    await fs.access(thumbnailPath);
    return thumbnailPath;
  } catch {
    // 缩略图不存在，需要生成
  }
  
  // 确保缩略图目录存在
  const thumbnailDir = getThumbnailDir(currentFolder);
  await fs.mkdir(thumbnailDir, { recursive: true });
  
  // 生成缩略图
  await sharp(imagePath)
    .resize(thumbnailSize, thumbnailSize, {
      fit: 'cover',
      position: 'center',
    })
    .webp({ quality: 85 })
    .toFile(thumbnailPath);
  
  return thumbnailPath;
});

// 扫描文件夹中的图片
async function scanFolder(
  folderPath: string, 
  onProgress?: (current: number, total: number, currentFile: string) => void
): Promise<ImageInfo[]> {
  const images: ImageInfo[] = [];
  
  async function scanDir(dir: string) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    
    // 过滤掉隐藏目录和缩略图目录
    const validEntries = entries.filter(entry => {
      if (entry.name.startsWith('.')) return false;
      if (entry.isDirectory() && entry.name === THUMBNAIL_DIR) return false;
      return true;
    });
    
    // 先收集所有文件路径
    const filePaths: string[] = [];
    for (const entry of validEntries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await scanDir(fullPath);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (SUPPORTED_EXTENSIONS.includes(ext)) {
          filePaths.push(fullPath);
        }
      }
    }
    
    // 处理图片文件
    const totalFiles = filePaths.length;
    for (let i = 0; i < filePaths.length; i++) {
      const filePath = filePaths[i];
      try {
        const stats = await fs.stat(filePath);
        const ext = path.extname(filePath).toLowerCase();
        
        // 获取图片尺寸
        let width = 0;
        let height = 0;
        try {
          const metadata = await sharp(filePath).metadata();
          width = metadata.width || 0;
          height = metadata.height || 0;
        } catch {
          // 如果 sharp 无法读取，跳过尺寸信息
        }
        
        const imageInfo: ImageInfo = {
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
      } catch (error) {
        console.error(`Error processing ${filePath}:`, error);
      }
    }
  }
  
  await scanDir(folderPath);
  return images;
}

// 扫描图片库
ipcMain.handle('scan-library', async (_event, folderPath: string) => {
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
  
  // 加载现有的标签数据
  let tags: TagData = {};
  const dataFilePath = path.join(folderPath, DATA_FILE_NAME);
  try {
    const existingData = await fs.readFile(dataFilePath, 'utf-8');
    const libraryData: LibraryData = JSON.parse(existingData);
    tags = libraryData.tags || {};
  } catch {
    // 文件不存在或解析失败，使用空标签
  }
  
  // 合并新扫描的图片和现有标签
  const libraryData: LibraryData = {
    version: '1.0.0',
    images,
    tags,
    scanTime: Date.now(),
  };
  
  // 保存到文件
  await fs.writeFile(dataFilePath, JSON.stringify(libraryData, null, 2));
  
  return libraryData;
});

// 加载图片库
ipcMain.handle('load-library', async (_event, folderPath: string) => {
  currentFolder = folderPath;
  const dataFilePath = path.join(folderPath, DATA_FILE_NAME);
  
  try {
    const data = await fs.readFile(dataFilePath, 'utf-8');
    const libraryData: LibraryData = JSON.parse(data);
    return libraryData;
  } catch {
    return null;
  }
});

// 保存标签
ipcMain.handle('save-tags', async (_event, folderPath: string, imageId: string, tags: string[]) => {
  const dataFilePath = path.join(folderPath, DATA_FILE_NAME);
  
  let libraryData: LibraryData;
  try {
    const data = await fs.readFile(dataFilePath, 'utf-8');
    libraryData = JSON.parse(data);
  } catch {
    throw new Error('Library data not found');
  }
  
  libraryData.tags[imageId] = tags;
  await fs.writeFile(dataFilePath, JSON.stringify(libraryData, null, 2));
});

// 删除标签
ipcMain.handle('remove-tag', async (_event, folderPath: string, imageId: string, tag: string) => {
  const dataFilePath = path.join(folderPath, DATA_FILE_NAME);
  
  let libraryData: LibraryData;
  try {
    const data = await fs.readFile(dataFilePath, 'utf-8');
    libraryData = JSON.parse(data);
  } catch {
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

// 打开图片
ipcMain.handle('open-image', async (_event, imagePath: string) => {
  await shell.openPath(imagePath);
});

// 在文件管理器中显示
ipcMain.handle('reveal-in-finder', async (_event, imagePath: string) => {
  await shell.showItemInFolder(imagePath);
});
