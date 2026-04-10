import { contextBridge, ipcRenderer } from 'electron';
import type { LibraryData, ScanProgress, ThumbnailSize } from './types';

export interface ElectronAPI {
  // 文件夹操作
  selectFolder: () => Promise<string | null>;
  getCurrentFolder: () => Promise<string | null>;
  
  // 图片库操作
  scanLibrary: (folderPath: string) => Promise<LibraryData>;
  onScanProgress: (callback: (progress: ScanProgress) => void) => () => void;
  loadLibrary: (folderPath: string) => Promise<LibraryData | null>;
  
  // 缩略图
  generateThumbnail: (imagePath: string, size: ThumbnailSize) => Promise<string>;
  getThumbnailPath: (imagePath: string, size: ThumbnailSize) => string;
  
  // 标签操作
  saveTags: (folderPath: string, imageId: string, tags: string[]) => Promise<void>;
  removeTag: (folderPath: string, imageId: string, tag: string) => Promise<void>;
  
  // 文件操作
  openImage: (imagePath: string) => Promise<void>;
  revealInFinder: (imagePath: string) => Promise<void>;
}

const api: ElectronAPI = {
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  getCurrentFolder: () => ipcRenderer.invoke('get-current-folder'),
  
  scanLibrary: (folderPath: string) => ipcRenderer.invoke('scan-library', folderPath),
  onScanProgress: (callback: (progress: ScanProgress) => void) => {
    const handler = (_event: unknown, progress: ScanProgress) => callback(progress);
    ipcRenderer.on('scan-progress', handler);
    return () => ipcRenderer.removeListener('scan-progress', handler);
  },
  loadLibrary: (folderPath: string) => ipcRenderer.invoke('load-library', folderPath),
  
  generateThumbnail: (imagePath: string, size: ThumbnailSize) => 
    ipcRenderer.invoke('generate-thumbnail', imagePath, size),
  getThumbnailPath: (imagePath: string, size: ThumbnailSize) => 
    ipcRenderer.sendSync('get-thumbnail-path', imagePath, size),
  
  saveTags: (folderPath: string, imageId: string, tags: string[]) => 
    ipcRenderer.invoke('save-tags', folderPath, imageId, tags),
  removeTag: (folderPath: string, imageId: string, tag: string) => 
    ipcRenderer.invoke('remove-tag', folderPath, imageId, tag),
  
  openImage: (imagePath: string) => ipcRenderer.invoke('open-image', imagePath),
  revealInFinder: (imagePath: string) => ipcRenderer.invoke('reveal-in-finder', imagePath),
};

contextBridge.exposeInMainWorld('electronAPI', api);
