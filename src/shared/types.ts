export interface ImageItem {
  id: string
  filePath: string
  fileName: string
  fileSize: number
  width: number
  height: number
  mimeType: string
  tags: string[]
  thumbnailPath?: string
  addedAt: number
}

export interface AppConfig {
  libraryPath: string | null
  thumbnailSize: number
}

export interface TagData {
  images: Record<string, string[]>
  allTags: string[]
}

export interface ScanProgress {
  current: number
  total: number
  fileName: string
}

export type IPCChannel =
  | 'select-folder'
  | 'scan-images'
  | 'get-images'
  | 'get-thumbnail'
  | 'save-tags'
  | 'load-tags'
  | 'get-config'
  | 'save-config'
  | 'scan-progress'
