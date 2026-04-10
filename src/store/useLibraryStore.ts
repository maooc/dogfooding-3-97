import { create } from 'zustand';
import type { ImageInfo, LibraryData, ScanProgress, ThumbnailSize } from '../types';

interface LibraryState {
  // 图片库状态
  folderPath: string | null;
  images: ImageInfo[];
  tags: Record<string, string[]>;
  isScanning: boolean;
  scanProgress: ScanProgress | null;
  
  // 视图状态
  selectedImageIndex: number | null;
  thumbnailSize: ThumbnailSize;
  searchQuery: string;
  selectedTags: string[];
  isImageViewerOpen: boolean;
  
  // 操作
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
  
  // 计算属性
  getFilteredImages: () => ImageInfo[];
  getAllTags: () => string[];
  getImageTags: (imageId: string) => string[];
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  // 初始状态
  folderPath: null,
  images: [],
  tags: {},
  isScanning: false,
  scanProgress: null,
  selectedImageIndex: null,
  thumbnailSize: 'medium',
  searchQuery: '',
  selectedTags: [],
  isImageViewerOpen: false,

  // 基础设置
  setFolderPath: (path) => set({ folderPath: path }),
  setImages: (images) => set({ images }),
  setTags: (tags) => set({ tags }),
  setIsScanning: (isScanning) => set({ isScanning }),
  setScanProgress: (progress) => set({ scanProgress: progress }),
  setSelectedImageIndex: (index) => set({ selectedImageIndex: index }),
  setThumbnailSize: (size) => set({ thumbnailSize: size }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedTags: (tags) => set({ selectedTags: tags }),
  
  toggleTag: (tag) => {
    const { selectedTags } = get();
    if (selectedTags.includes(tag)) {
      set({ selectedTags: selectedTags.filter(t => t !== tag) });
    } else {
      set({ selectedTags: [...selectedTags, tag] });
    }
  },
  
  setIsImageViewerOpen: (isOpen) => set({ isImageViewerOpen: isOpen }),

  // 加载图片库数据
  loadLibraryData: (data) => {
    set({
      images: data.images,
      tags: data.tags,
    });
  },

  // 添加标签到图片
  addTagToImage: (imageId, tag) => {
    const { tags, folderPath } = get();
    const currentTags = tags[imageId] || [];
    if (!currentTags.includes(tag)) {
      const newTags = { ...tags, [imageId]: [...currentTags, tag] };
      set({ tags: newTags });
      
      // 保存到文件
      if (folderPath) {
        window.electronAPI.saveTags(folderPath, imageId, newTags[imageId]);
      }
    }
  },

  // 从图片移除标签
  removeTagFromImage: (imageId, tag) => {
    const { tags, folderPath } = get();
    const currentTags = tags[imageId] || [];
    const newTags = { 
      ...tags, 
      [imageId]: currentTags.filter(t => t !== tag) 
    };
    if (newTags[imageId].length === 0) {
      delete newTags[imageId];
    }
    set({ tags: newTags });
    
    // 保存到文件
    if (folderPath) {
      window.electronAPI.removeTag(folderPath, imageId, tag);
    }
  },

  // 获取过滤后的图片
  getFilteredImages: () => {
    const { images, searchQuery, selectedTags, tags } = get();
    
    return images.filter(image => {
      // 搜索过滤
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchFilename = image.filename.toLowerCase().includes(query);
        const matchTags = (tags[image.id] || []).some(tag => 
          tag.toLowerCase().includes(query)
        );
        if (!matchFilename && !matchTags) return false;
      }
      
      // 标签过滤
      if (selectedTags.length > 0) {
        const imageTags = tags[image.id] || [];
        const hasAllTags = selectedTags.every(tag => imageTags.includes(tag));
        if (!hasAllTags) return false;
      }
      
      return true;
    });
  },

  // 获取所有标签
  getAllTags: () => {
    const { tags } = get();
    const allTags = new Set<string>();
    Object.values(tags).forEach(imageTags => {
      imageTags.forEach(tag => allTags.add(tag));
    });
    return Array.from(allTags).sort();
  },

  // 获取图片的标签
  getImageTags: (imageId) => {
    const { tags } = get();
    return tags[imageId] || [];
  },
}));
