import { create } from 'zustand'
import { ImageItem, AppConfig, TagData, ScanProgress } from '../shared/types'

interface AppState {
  config: AppConfig
  images: ImageItem[]
  filteredImages: ImageItem[]
  selectedImage: ImageItem | null
  viewerIndex: number
  isScanning: boolean
  scanProgress: ScanProgress | null
  thumbnailSize: number
  searchQuery: string
  selectedTags: string[]
  tagData: TagData
  thumbnails: Record<string, string>
  setConfig: (config: AppConfig) => void
  setImages: (images: ImageItem[]) => void
  setSelectedImage: (image: ImageItem | null, index: number) => void
  setIsScanning: (isScanning: boolean) => void
  setScanProgress: (progress: ScanProgress | null) => void
  setThumbnailSize: (size: number) => void
  setSearchQuery: (query: string) => void
  toggleTag: (tag: string) => void
  setTagData: (tagData: TagData) => void
  addTagsToImage: (imageId: string, tags: string[]) => void
  removeTagFromImage: (imageId: string, tag: string) => void
  setThumbnail: (imageId: string, path: string) => void
  filterImages: () => void
  nextImage: () => void
  prevImage: () => void
}

export const useStore = create<AppState>((set, get) => ({
  config: {
    libraryPath: null,
    thumbnailSize: 200
  },
  images: [],
  filteredImages: [],
  selectedImage: null,
  viewerIndex: -1,
  isScanning: false,
  scanProgress: null,
  thumbnailSize: 200,
  searchQuery: '',
  selectedTags: [],
  tagData: {
    images: {},
    allTags: []
  },
  thumbnails: {},

  setConfig: (config) => set({ config, thumbnailSize: config.thumbnailSize }),

  setImages: (images) => {
    set({ images })
    get().filterImages()
  },

  setSelectedImage: (image, index) => set({ selectedImage: image, viewerIndex: index }),

  setIsScanning: (isScanning) => set({ isScanning }),

  setScanProgress: (progress) => set({ scanProgress: progress }),

  setThumbnailSize: (size) => set({ thumbnailSize: size }),

  setSearchQuery: (query) => {
    set({ searchQuery: query })
    get().filterImages()
  },

  toggleTag: (tag) => {
    set((state) => {
      const selectedTags = state.selectedTags.includes(tag)
        ? state.selectedTags.filter((t) => t !== tag)
        : [...state.selectedTags, tag]
      return { selectedTags }
    })
    get().filterImages()
  },

  setTagData: (tagData) => set({ tagData }),

  addTagsToImage: (imageId, tags) => {
    set((state) => {
      const imageTags = state.tagData.images[imageId] || []
      const newTags = [...new Set([...imageTags, ...tags])]
      const allTags = [...new Set([...state.tagData.allTags, ...tags])]

      const images = state.images.map((img) => {
        if (img.id === imageId) {
          return { ...img, tags: newTags }
        }
        return img
      })

      return {
        images,
        tagData: {
          images: {
            ...state.tagData.images,
            [imageId]: newTags
          },
          allTags
        }
      }
    })
    get().filterImages()
  },

  removeTagFromImage: (imageId, tag) => {
    set((state) => {
      const imageTags = (state.tagData.images[imageId] || []).filter(
        (t) => t !== tag
      )

      const images = state.images.map((img) => {
        if (img.id === imageId) {
          return { ...img, tags: imageTags }
        }
        return img
      })

      return {
        images,
        tagData: {
          ...state.tagData,
          images: {
            ...state.tagData.images,
            [imageId]: imageTags
          }
        }
      }
    })
    get().filterImages()
  },

  setThumbnail: (imageId, path) =>
    set((state) => ({
      thumbnails: {
        ...state.thumbnails,
        [imageId]: path
      }
    })),

  filterImages: () =>
    set((state) => {
      let filtered = [...state.images]

      if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase()
        filtered = filtered.filter((img) =>
          img.fileName.toLowerCase().includes(query)
        )
      }

      if (state.selectedTags.length > 0) {
        filtered = filtered.filter((img) =>
          state.selectedTags.every((tag) => img.tags.includes(tag))
        )
      }

      return { filteredImages: filtered }
    }),

  nextImage: () =>
    set((state) => {
      if (state.viewerIndex < state.filteredImages.length - 1) {
        const nextIndex = state.viewerIndex + 1
        return {
          viewerIndex: nextIndex,
          selectedImage: state.filteredImages[nextIndex]
        }
      }
      return state
    }),

  prevImage: () =>
    set((state) => {
      if (state.viewerIndex > 0) {
        const prevIndex = state.viewerIndex - 1
        return {
          viewerIndex: prevIndex,
          selectedImage: state.filteredImages[prevIndex]
        }
      }
      return state
    })
}))
