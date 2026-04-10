import * as fs from 'fs';
import * as path from 'path';

const SUPPORTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

export interface ImageInfo {
  path: string;
  name: string;
  size: number;
  modifiedTime: number;
}

async function walkDirectory(dir: string): Promise<string[]> {
  const files: string[] = [];
  
  const entries = await fs.promises.readdir(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    
    if (entry.isDirectory()) {
      if (entry.name === '.piccollector-cache') continue;
      const subFiles = await walkDirectory(fullPath);
      files.push(...subFiles);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (SUPPORTED_EXTENSIONS.includes(ext)) {
        files.push(fullPath);
      }
    }
  }
  
  return files;
}

export async function scanFolder(folderPath: string): Promise<ImageInfo[]> {
  const filePaths = await walkDirectory(folderPath);
  const imageInfos: ImageInfo[] = [];
  
  for (const filePath of filePaths) {
    try {
      const stats = await fs.promises.stat(filePath);
      imageInfos.push({
        path: filePath,
        name: path.basename(filePath),
        size: stats.size,
        modifiedTime: stats.mtimeMs,
      });
    } catch (error) {
      console.error(`Failed to get stats for ${filePath}:`, error);
    }
  }
  
  return imageInfos.sort((a, b) => a.name.localeCompare(b.name));
}

export const fileScanner = {
  scanFolder,
};
