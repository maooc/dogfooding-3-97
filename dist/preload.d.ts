import type { LibraryData, ScanProgress, ThumbnailSize } from './types';
export interface ElectronAPI {
    selectFolder: () => Promise<string | null>;
    getCurrentFolder: () => Promise<string | null>;
    scanLibrary: (folderPath: string) => Promise<LibraryData>;
    onScanProgress: (callback: (progress: ScanProgress) => void) => () => void;
    loadLibrary: (folderPath: string) => Promise<LibraryData | null>;
    generateThumbnail: (imagePath: string, size: ThumbnailSize) => Promise<string>;
    getThumbnailPath: (imagePath: string, size: ThumbnailSize) => string;
    saveTags: (folderPath: string, imageId: string, tags: string[]) => Promise<void>;
    removeTag: (folderPath: string, imageId: string, tag: string) => Promise<void>;
    openImage: (imagePath: string) => Promise<void>;
    revealInFinder: (imagePath: string) => Promise<void>;
}
//# sourceMappingURL=preload.d.ts.map