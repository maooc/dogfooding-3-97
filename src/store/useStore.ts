import { create } from 'zustand';
import { ImageItem, TagsData } from '../types';

interface StoreState {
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
  tagsMap: Record<string, string[]>;
}

interface StoreActions {
  setLibraryPath: (path: string | null) => void;
  setImages: (images: ImageItem[]) => void;
  setFilteredImages: (images: ImageItem[]) => void;
  setSelectedImageIndex: (index: number | null) => void;
  setAllTags: (tags: string[]) => void;
  setSelectedTag: (tag: string | null) => void;
  setSearchQuery: (query: string) => void;
  setThumbnailSize: (size: number) => void;
  setIsLoading: (loading: boolean) => void;
  setIsViewerOpen: (open: boolean) => void;
  setTagsMap: (tagsMap: Record<string, string[]>) => void;
  updateImageTags: (imagePath: string, tags: string[]) => void;
  applyFilters: () => void;
  loadLibrary: (path: string) => Promise<void>;
  openViewer: (index: number) => void;
  closeViewer: () => void;
  navigateImage: (direction: 'prev' | 'next') => void;
  addTagToImage: (imagePath: string, tag: string) => Promise<void>;
  removeTagFromImage: (imagePath: string, tag: string) => Promise<void>;
}

export const useStore = create<StoreState & StoreActions>((set, get) => ({
  libraryPath: null,
  images: [],
  filteredImages: [],
  selectedImageIndex: null,
  allTags: [],
  selectedTag: null,
  searchQuery: '',
  thumbnailSize: 150,
  isLoading: false,
  isViewerOpen: false,
  tagsMap: {},

  setLibraryPath: (path) => set({ libraryPath: path }),
  setImages: (images) => set({ images }),
  setFilteredImages: (images) => set({ filteredImages: images }),
  setSelectedImageIndex: (index) => set({ selectedImageIndex: index }),
  setAllTags: (tags) => set({ allTags: tags }),
  setSelectedTag: (tag) => set({ selectedTag: tag }),
  setSearchQuery: (query) => {
    set({ searchQuery: query });
    get().applyFilters();
  },
  setThumbnailSize: (size) => set({ thumbnailSize: size }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setIsViewerOpen: (open) => set({ isViewerOpen: open }),
  setTagsMap: (tagsMap) => set({ tagsMap }),

  updateImageTags: (imagePath, tags) => {
    const { images, filteredImages } = get();
    const updateImages = (imgs: ImageItem[]) =>
      imgs.map((img) =>
        img.path === imagePath ? { ...img, tags } : img
      );
    set({
      images: updateImages(images),
      filteredImages: updateImages(filteredImages),
    });
  },

  applyFilters: () => {
    const { images, selectedTag, searchQuery } = get();
    let filtered = [...images];

    if (selectedTag) {
      filtered = filtered.filter((img) => img.tags.includes(selectedTag));
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((img) =>
        img.name.toLowerCase().includes(query)
      );
    }

    set({ filteredImages: filtered });
  },

  loadLibrary: async (path) => {
    const { applyFilters } = get();
    set({ isLoading: true, libraryPath: path });

    try {
      const imageInfos = await window.electronAPI.scanImages(path);
      const tagsData: TagsData = await window.electronAPI.loadTags(path);

      const images: ImageItem[] = imageInfos.map((info) => ({
        ...info,
        tags: tagsData.tags[info.path] || [],
      }));

      set({
        images,
        allTags: tagsData.allTags,
        tagsMap: tagsData.tags,
      });

      applyFilters();

      for (const image of images) {
        const cachedThumbnail = await window.electronAPI.getThumbnail(image.path, path);
        if (!cachedThumbnail) {
          window.electronAPI.generateThumbnail(image.path, path);
        }
      }
    } catch (error) {
      console.error('Failed to load library:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  openViewer: (index) => {
    set({ selectedImageIndex: index, isViewerOpen: true });
  },

  closeViewer: () => {
    set({ isViewerOpen: false, selectedImageIndex: null });
  },

  navigateImage: (direction) => {
    const { selectedImageIndex, filteredImages } = get();
    if (selectedImageIndex === null) return;

    let newIndex = selectedImageIndex;
    if (direction === 'prev') {
      newIndex = selectedImageIndex > 0 ? selectedImageIndex - 1 : filteredImages.length - 1;
    } else {
      newIndex = selectedImageIndex < filteredImages.length - 1 ? selectedImageIndex + 1 : 0;
    }

    set({ selectedImageIndex: newIndex });
  },

  addTagToImage: async (imagePath, tag) => {
    const { libraryPath, allTags, applyFilters } = get();
    if (!libraryPath) return;

    await window.electronAPI.addTag(libraryPath, imagePath, tag);

    const newAllTags = allTags.includes(tag) ? allTags : [...allTags, tag].sort();
    set({ allTags: newAllTags });

    const tagsData = await window.electronAPI.loadTags(libraryPath);
    set({ tagsMap: tagsData.tags });

    get().updateImageTags(imagePath, tagsData.tags[imagePath] || []);
    applyFilters();
  },

  removeTagFromImage: async (imagePath, tag) => {
    const { libraryPath, applyFilters } = get();
    if (!libraryPath) return;

    await window.electronAPI.removeTag(libraryPath, imagePath, tag);

    const tagsData = await window.electronAPI.loadTags(libraryPath);
    set({ allTags: tagsData.allTags, tagsMap: tagsData.tags });

    get().updateImageTags(imagePath, tagsData.tags[imagePath] || []);
    applyFilters();
  },
}));
