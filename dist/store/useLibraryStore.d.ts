import type { ImageInfo, LibraryData, ScanProgress, ThumbnailSize } from '../types';
interface LibraryState {
    folderPath: string | null;
    images: ImageInfo[];
    tags: Record<string, string[]>;
    isScanning: boolean;
    scanProgress: ScanProgress | null;
    selectedImageIndex: number | null;
    thumbnailSize: ThumbnailSize;
    searchQuery: string;
    selectedTags: string[];
    isImageViewerOpen: boolean;
    setFolderPath: (path: string | null) => void;
    setImages: (images: ImageInfo[]) => void;
    setTags: (tags: Record<string, string[]>) => void;
    setIsScanning: (isScanning: boolean) => void;
    setScanProgress: (progress: ScanProgress | null) => void;
    setSelectedImageIndex: (index: number | null) => void;
    setThumbnailSize: (size: ThumbnailSize) => void;
    setSearchQuery: (query: string) => void;
    setSelectedTags: (tags: string[]) => void;
    toggleTag: (tag: string) => void;
    setIsImageViewerOpen: (isOpen: boolean) => void;
    loadLibraryData: (data: LibraryData) => void;
    addTagToImage: (imageId: string, tag: string) => void;
    removeTagFromImage: (imageId: string, tag: string) => void;
    getFilteredImages: () => ImageInfo[];
    getAllTags: () => string[];
    getImageTags: (imageId: string) => string[];
}
export declare const useLibraryStore: import("zustand").UseBoundStore<import("zustand").StoreApi<LibraryState>>;
export {};
//# sourceMappingURL=useLibraryStore.d.ts.map