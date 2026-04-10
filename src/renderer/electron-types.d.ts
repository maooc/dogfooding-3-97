export {}

declare global {
  interface Window {
    electronAPI: {
      selectFolder: () => Promise<string | null>
      scanImages: (folderPath: string) => Promise<any[]>
      getThumbnail: (image: any, libraryPath: string) => Promise<string>
      loadTags: (libraryPath: string) => Promise<any>
      saveTags: (libraryPath: string, tagData: any) => Promise<boolean>
      getConfig: () => Promise<any>
      saveConfig: (config: any) => Promise<boolean>
      onScanProgress: (callback: (progress: any) => void) => () => void
    }
  }
}
