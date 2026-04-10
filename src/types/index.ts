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

export const THUMBNAIL_SIZES: Record<ThumbnailSize, number> = {
  small: 150,
  medium: 200,
  large: 300,
};

export const SUPPORTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
