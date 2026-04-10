import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron'
import { ImageItem, TagData, AppConfig, ScanProgress } from './shared/types'

contextBridge.exposeInMainWorld('electronAPI', {
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  scanImages: (folderPath: string) => ipcRenderer.invoke('scan-images', folderPath),
  getThumbnail: (image: ImageItem, libraryPath: string) =>
    ipcRenderer.invoke('get-thumbnail', image, libraryPath),
  loadTags: (libraryPath: string) => ipcRenderer.invoke('load-tags', libraryPath),
  saveTags: (libraryPath: string, tagData: TagData) =>
    ipcRenderer.invoke('save-tags', libraryPath, tagData),
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config: AppConfig) => ipcRenderer.invoke('save-config', config),
  onScanProgress: (callback: (progress: ScanProgress) => void) => {
    const handler = (_: IpcRendererEvent, progress: ScanProgress) =>
      callback(progress)
    ipcRenderer.on('scan-progress', handler)
    return () => ipcRenderer.removeListener('scan-progress', handler)
  }
})

declare global {
  interface Window {
    electronAPI: {
      selectFolder: () => Promise<string | null>
      scanImages: (folderPath: string) => Promise<ImageItem[]>
      getThumbnail: (image: ImageItem, libraryPath: string) => Promise<string>
      loadTags: (libraryPath: string) => Promise<TagData>
      saveTags: (libraryPath: string, tagData: TagData) => Promise<boolean>
      getConfig: () => Promise<AppConfig>
      saveConfig: (config: AppConfig) => Promise<boolean>
      onScanProgress: (
        callback: (progress: ScanProgress) => void
      ) => () => void
    }
  }
}
