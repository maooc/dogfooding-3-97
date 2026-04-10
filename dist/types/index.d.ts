export interface ImageInfo {
    id: string;
    path: string;
    filename: string;
    extension: string;
    size: number;
    modifiedTime: number;
    thumbnailPath: string;
    width: number;
    height: number;
}
export interface TagData {
    [imageId: string]: string[];
}
export interface LibraryData {
    version: string;
    images: ImageInfo[];
    tags: TagData;
    scanTime: number;
}
export interface ScanProgress {
    current: number;
    total: number;
    currentFile: string;
}
export type ThumbnailSize = 'small' | 'medium' | 'large';
export declare const THUMBNAIL_SIZES: Record<ThumbnailSize, number>;
export declare const SUPPORTED_EXTENSIONS: string[];
//# sourceMappingURL=index.d.ts.map