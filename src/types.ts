import { ImageInfo } from './electron/fileScanner';

export interface ImageItem extends ImageInfo {
  thumbnailPath?: string;
  tags: string[];
}

export interface TagsData {
  version: number;
  tags: Record<string, string[]>;
  allTags: string[];
}

export interface AppState {
  libraryPath: string | null;
  images: ImageItem[];
  filteredImages: ImageItem[];
  selectedImageIndex: number | null;
  allTags: string[];
  selectedTag: string | null;
  searchQuery: string;
  thumbnailSize: number;
  isLoading: boolean;
  isViewerOpen: boolean;
}

export interface ElectronAPI {
  selectFolder: () => Promise<string | null>;
  scanImages: (folderPath: string) => Promise<ImageInfo[]>;
  generateThumbnail: (imagePath: string, libraryPath: string) => Promise<string>;
  getThumbnail: (imagePath: string, libraryPath: string) => Promise<string | null>;
  loadTags: (libraryPath: string) => Promise<TagsData>;
  saveTags: (libraryPath: string, tags: Record<string, string[]>) => Promise<boolean>;
  addTag: (libraryPath: string, imagePath: string, tag: string) => Promise<boolean>;
  removeTag: (libraryPath: string, imagePath: string, tag: string) => Promise<boolean>;
  getAllTags: (libraryPath: string) => Promise<string[]>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
