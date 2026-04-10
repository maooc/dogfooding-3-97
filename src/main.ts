import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import * as path from 'path'
import * as fs from 'fs/promises'
import { existsSync } from 'fs'
import sharp from 'sharp'
import crypto from 'crypto'
import { ImageItem, TagData, AppConfig, ScanProgress } from './shared/types'

const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif']
const CONFIG_FILE = '.piccollector.json'
const THUMBNAIL_CACHE_DIR = '.piccollector-cache'

let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    title: 'PicCollector - 图片收藏管理器'
  })

  const isDev = !app.isPackaged
  
  if (isDev) {
    mainWindow.loadURL('http://localhost:3000')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, './renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openDirectory']
  })

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0]
  }
  return null
})

async function scanDirectory(
  dirPath: string,
  basePath: string,
  progressCallback: (progress: ScanProgress) => void,
  totalFiles: { count: number },
  processedFiles: { count: number }
): Promise<ImageItem[]> {
  const images: ImageItem[] = []
  const entries = await fs.readdir(dirPath, { withFileTypes: true })

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name)

    if (entry.isDirectory()) {
      const subImages = await scanDirectory(
        fullPath,
        basePath,
        progressCallback,
        totalFiles,
        processedFiles
      )
      images.push(...subImages)
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase()
      if (IMAGE_EXTENSIONS.includes(ext)) {
        totalFiles.count++
      }
    }
  }

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name)

    if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase()
      if (IMAGE_EXTENSIONS.includes(ext)) {
        try {
          const stats = await fs.stat(fullPath)
          const metadata = await sharp(fullPath).metadata()

          const id = crypto
            .createHash('md5')
            .update(fullPath)
            .digest('hex')

          const image: ImageItem = {
            id,
            filePath: fullPath,
            fileName: entry.name,
            fileSize: stats.size,
            width: metadata.width || 0,
            height: metadata.height || 0,
            mimeType: metadata.format || '',
            tags: [],
            addedAt: Date.now()
          }

          images.push(image)
          processedFiles.count++
          progressCallback({
            current: processedFiles.count,
            total: totalFiles.count,
            fileName: entry.name
          })
        } catch (error) {
          console.error(`Error processing ${fullPath}:`, error)
        }
      }
    }
  }

  return images
}

ipcMain.handle('scan-images', async (_, folderPath: string) => {
  const cacheDir = path.join(folderPath, THUMBNAIL_CACHE_DIR)
  if (!existsSync(cacheDir)) {
    await fs.mkdir(cacheDir, { recursive: true })
  }

  const totalFiles = { count: 0 }
  const processedFiles = { count: 0 }

  const images = await scanDirectory(
    folderPath,
    folderPath,
    (progress) => {
      mainWindow?.webContents.send('scan-progress', progress)
    },
    totalFiles,
    processedFiles
  )

  const tagData = await loadTagsFromFile(folderPath)
  images.forEach((img) => {
    img.tags = tagData.images[img.id] || []
  })

  await saveConfig({
    libraryPath: folderPath,
    thumbnailSize: 200
  })

  return images
})

ipcMain.handle('get-thumbnail', async (_, image: ImageItem, libraryPath: string) => {
  const cacheDir = path.join(libraryPath, THUMBNAIL_CACHE_DIR)
  const thumbnailPath = path.join(cacheDir, `${image.id}.webp`)

  if (existsSync(thumbnailPath)) {
    return thumbnailPath
  }

  try {
    await sharp(image.filePath)
      .resize(300, 300, {
        fit: 'inside',
        withoutEnlargement: true
      })
      .webp({ quality: 80 })
      .toFile(thumbnailPath)

    return thumbnailPath
  } catch (error) {
    console.error('Error generating thumbnail:', error)
    return image.filePath
  }
})

async function loadTagsFromFile(libraryPath: string): Promise<TagData> {
  const configPath = path.join(libraryPath, CONFIG_FILE)

  try {
    if (existsSync(configPath)) {
      const content = await fs.readFile(configPath, 'utf-8')
      const data = JSON.parse(content)
      return {
        images: data.images || {},
        allTags: data.allTags || []
      }
    }
  } catch (error) {
    console.error('Error loading tags:', error)
  }

  return {
    images: {},
    allTags: []
  }
}

ipcMain.handle('load-tags', async (_, libraryPath: string) => {
  return loadTagsFromFile(libraryPath)
})

ipcMain.handle('save-tags', async (_, libraryPath: string, tagData: TagData) => {
  const configPath = path.join(libraryPath, CONFIG_FILE)

  try {
    await fs.writeFile(configPath, JSON.stringify(tagData, null, 2))
    return true
  } catch (error) {
    console.error('Error saving tags:', error)
    return false
  }
})

async function saveConfig(config: AppConfig): Promise<void> {
  const configPath = path.join(app.getPath('userData'), 'config.json')
  try {
    await fs.mkdir(path.dirname(configPath), { recursive: true })
    await fs.writeFile(configPath, JSON.stringify(config, null, 2))
  } catch (error) {
    console.error('Error saving config:', error)
  }
}

ipcMain.handle('get-config', async (): Promise<AppConfig> => {
  const configPath = path.join(app.getPath('userData'), 'config.json')

  try {
    if (existsSync(configPath)) {
      const content = await fs.readFile(configPath, 'utf-8')
      return JSON.parse(content)
    }
  } catch (error) {
    console.error('Error loading config:', error)
  }

  return {
    libraryPath: null,
    thumbnailSize: 200
  }
})

ipcMain.handle('save-config', async (_, config: AppConfig) => {
  await saveConfig(config)
  return true
})
