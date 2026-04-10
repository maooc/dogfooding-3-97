import { contextBridge, ipcRenderer } from 'electron';

const api = {
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  scanImages: (folderPath: string) => ipcRenderer.invoke('scan-images', folderPath),
  generateThumbnail: (imagePath: string, libraryPath: string) => 
    ipcRenderer.invoke('generate-thumbnail', imagePath, libraryPath),
  getThumbnail: (imagePath: string, libraryPath: string) => 
    ipcRenderer.invoke('get-thumbnail', imagePath, libraryPath),
  loadTags: (libraryPath: string) => ipcRenderer.invoke('load-tags', libraryPath),
  saveTags: (libraryPath: string, tags: Record<string, string[]>) => 
    ipcRenderer.invoke('save-tags', libraryPath, tags),
  addTag: (libraryPath: string, imagePath: string, tag: string) => 
    ipcRenderer.invoke('add-tag', libraryPath, imagePath, tag),
  removeTag: (libraryPath: string, imagePath: string, tag: string) => 
    ipcRenderer.invoke('remove-tag', libraryPath, imagePath, tag),
  getAllTags: (libraryPath: string) => ipcRenderer.invoke('get-all-tags', libraryPath),
};

contextBridge.exposeInMainWorld('electronAPI', api);

export type ElectronAPI = typeof api;
