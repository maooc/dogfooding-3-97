import * as fs from 'fs';
import * as path from 'path';
import { createHash } from 'crypto';

const THUMBNAIL_SIZE = 200;
const CACHE_DIR_NAME = '.piccollector-cache';

function getCacheDir(libraryPath: string): string {
  return path.join(libraryPath, CACHE_DIR_NAME);
}

function getImageHash(imagePath: string): string {
  return createHash('md5').update(imagePath).digest('hex');
}

function getThumbnailFileName(imagePath: string): string {
  const hash = getImageHash(imagePath);
  const ext = path.extname(imagePath).toLowerCase();
  return `${hash}${ext === '.gif' ? '.png' : ext}`;
}

export async function generate(imagePath: string, libraryPath: string): Promise<string> {
  const cacheDir = getCacheDir(libraryPath);
  const thumbnailFileName = getThumbnailFileName(imagePath);
  const thumbnailPath = path.join(cacheDir, thumbnailFileName);
  
  if (fs.existsSync(thumbnailPath)) {
    return thumbnailPath;
  }
  
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }
  
  const sharp = require('sharp');
  
  try {
    await sharp(imagePath)
      .resize(THUMBNAIL_SIZE, THUMBNAIL_SIZE, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .toFile(thumbnailPath);
    
    return thumbnailPath;
  } catch (error) {
    console.error(`Failed to generate thumbnail for ${imagePath}:`, error);
    return imagePath;
  }
}

export async function getThumbnailPath(imagePath: string, libraryPath: string): Promise<string | null> {
  const cacheDir = getCacheDir(libraryPath);
  const thumbnailFileName = getThumbnailFileName(imagePath);
  const thumbnailPath = path.join(cacheDir, thumbnailFileName);
  
  if (fs.existsSync(thumbnailPath)) {
    return thumbnailPath;
  }
  
  return null;
}

export const thumbnailGenerator = {
  generate,
  getThumbnailPath,
};
