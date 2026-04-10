import React, { useState, useEffect } from 'react'
import { useStore } from '../store'

export const ImageViewer: React.FC = () => {
  const {
    selectedImage,
    viewerIndex,
    filteredImages,
    setSelectedImage,
    nextImage,
    prevImage,
    config,
    addTagsToImage,
    removeTagFromImage,
    tagData
  } = useStore()

  const [tagInput, setTagInput] = useState('')
  const [showTagInput, setShowTagInput] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedImage) return

      if (e.key === 'Escape') {
        setSelectedImage(null, -1)
      } else if (e.key === 'ArrowRight') {
        nextImage()
      } else if (e.key === 'ArrowLeft') {
        prevImage()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedImage, nextImage, prevImage, setSelectedImage])

  useEffect(() => {
    if (selectedImage && config.libraryPath) {
      window.electronAPI.saveTags(config.libraryPath, tagData)
    }
  }, [tagData, selectedImage, config.libraryPath])

  const handleAddTag = () => {
    if (!selectedImage || !tagInput.trim()) return

    const tags = tagInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
    addTagsToImage(selectedImage.id, tags)
    setTagInput('')
    setShowTagInput(false)
  }

  if (!selectedImage) return null

  return (
    <div className="viewer-overlay" onClick={() => setSelectedImage(null, -1)}>
      <button
        className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        onClick={() => setSelectedImage(null, -1)}
      >
        ✕
      </button>

      {viewerIndex > 0 && (
        <button
          className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors text-2xl"
          onClick={(e) => {
            e.stopPropagation()
            prevImage()
          }}
        >
          ‹
        </button>
      )}

      {viewerIndex < filteredImages.length - 1 && (
        <button
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors text-2xl"
          onClick={(e) => {
            e.stopPropagation()
            nextImage()
          }}
        >
          ›
        </button>
      )}

      <div
        className="flex flex-col items-center max-h-full"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={`file://${selectedImage.filePath}`}
          alt={selectedImage.fileName}
          className="viewer-image"
        />

        <div className="mt-4 w-full max-w-2xl">
          <div className="text-center mb-4">
            <h3 className="font-medium truncate">{selectedImage.fileName}</h3>
            <p className="text-sm text-gray-400">
              {selectedImage.width} × {selectedImage.height} ·{' '}
              {(selectedImage.fileSize / 1024 / 1024).toFixed(2)} MB ·{' '}
              {viewerIndex + 1} / {filteredImages.length}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
            {selectedImage.tags.map((tag) => (
              <span key={tag} className="tag-badge">
                {tag}
                <button
                  className="ml-1 opacity-70 hover:opacity-100"
                  onClick={() => removeTagFromImage(selectedImage.id, tag)}
                >
                  ×
                </button>
              </span>
            ))}

            {showTagInput ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleAddTag()
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="输入标签，逗号分隔"
                  className="px-3 py-1 bg-gray-700 border border-gray-600 rounded-lg text-sm focus:outline-none focus:border-indigo-500"
                  autoFocus
                  onBlur={() => setTimeout(() => setShowTagInput(false), 200)}
                />
              </form>
            ) : (
              <button
                className="tag-badge bg-gray-600 hover:bg-gray-500"
                onClick={() => setShowTagInput(true)}
              >
                + 添加标签
              </button>
            )}
          </div>

          <p className="text-center text-xs text-gray-500">
            ← → 翻页 | ESC 关闭
          </p>
        </div>
      </div>
    </div>
  )
}
