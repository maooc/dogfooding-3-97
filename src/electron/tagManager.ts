import * as fs from 'fs';
import * as path from 'path';

const TAGS_FILE_NAME = '.piccollector.json';

interface TagsData {
  version: number;
  tags: Record<string, string[]>;
  allTags: string[];
}

function getTagsFilePath(libraryPath: string): string {
  return path.join(libraryPath, TAGS_FILE_NAME);
}

function createDefaultTagsData(): TagsData {
  return {
    version: 1,
    tags: {},
    allTags: [],
  };
}

export async function loadTags(libraryPath: string): Promise<TagsData> {
  const tagsFilePath = getTagsFilePath(libraryPath);
  
  if (!fs.existsSync(tagsFilePath)) {
    return createDefaultTagsData();
  }
  
  try {
    const content = await fs.promises.readFile(tagsFilePath, 'utf-8');
    return JSON.parse(content) as TagsData;
  } catch (error) {
    console.error('Failed to load tags:', error);
    return createDefaultTagsData();
  }
}

export async function saveTags(libraryPath: string, tags: Record<string, string[]>): Promise<boolean> {
  const tagsFilePath = getTagsFilePath(libraryPath);
  
  const allTagsSet = new Set<string>();
  Object.values(tags).forEach(tagList => {
    tagList.forEach(tag => allTagsSet.add(tag));
  });
  
  const data: TagsData = {
    version: 1,
    tags,
    allTags: Array.from(allTagsSet).sort(),
  };
  
  try {
    await fs.promises.writeFile(tagsFilePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Failed to save tags:', error);
    return false;
  }
}

export async function addTag(libraryPath: string, imagePath: string, tag: string): Promise<boolean> {
  const data = await loadTags(libraryPath);
  
  if (!data.tags[imagePath]) {
    data.tags[imagePath] = [];
  }
  
  if (!data.tags[imagePath].includes(tag)) {
    data.tags[imagePath].push(tag);
    data.tags[imagePath].sort();
  }
  
  if (!data.allTags.includes(tag)) {
    data.allTags.push(tag);
    data.allTags.sort();
  }
  
  const tagsFilePath = getTagsFilePath(libraryPath);
  try {
    await fs.promises.writeFile(tagsFilePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Failed to add tag:', error);
    return false;
  }
}

export async function removeTag(libraryPath: string, imagePath: string, tag: string): Promise<boolean> {
  const data = await loadTags(libraryPath);
  
  if (data.tags[imagePath]) {
    const index = data.tags[imagePath].indexOf(tag);
    if (index > -1) {
      data.tags[imagePath].splice(index, 1);
    }
    
    if (data.tags[imagePath].length === 0) {
      delete data.tags[imagePath];
    }
  }
  
  let tagStillInUse = false;
  for (const tagList of Object.values(data.tags)) {
    if (tagList.includes(tag)) {
      tagStillInUse = true;
      break;
    }
  }
  
  if (!tagStillInUse) {
    const index = data.allTags.indexOf(tag);
    if (index > -1) {
      data.allTags.splice(index, 1);
    }
  }
  
  const tagsFilePath = getTagsFilePath(libraryPath);
  try {
    await fs.promises.writeFile(tagsFilePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('Failed to remove tag:', error);
    return false;
  }
}

export async function getAllTags(libraryPath: string): Promise<string[]> {
  const data = await loadTags(libraryPath);
  return data.allTags;
}

export const tagManager = {
  loadTags,
  saveTags,
  addTag,
  removeTag,
  getAllTags,
};
