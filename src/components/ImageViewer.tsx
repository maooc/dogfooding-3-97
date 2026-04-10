import React, { useState, useEffect, useCallback } from 'react';
import { useStore } from '../store/useStore';

const ImageViewer: React.FC = () => {
  const {
    isViewerOpen,
    selectedImageIndex,
    filteredImages,
    closeViewer,
    navigateImage,
    addTagToImage,
    removeTagFromImage,
  } = useStore();

  const [newTag, setNewTag] = useState('');

  const currentImage = selectedImageIndex !== null ? filteredImages[selectedImageIndex] : null;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isViewerOpen) return;

      switch (e.key) {
        case 'Escape':
          closeViewer();
          break;
        case 'ArrowLeft':
          navigateImage('prev');
          break;
        case 'ArrowRight':
          navigateImage('next');
          break;
      }
    },
    [isViewerOpen, closeViewer, navigateImage]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleAddTag = async () => {
    if (!currentImage || !newTag.trim()) return;
    
    await addTagToImage(currentImage.path, newTag.trim());
    setNewTag('');
  };

  const handleRemoveTag = async (tag: string) => {
    if (!currentImage) return;
    await removeTagFromImage(currentImage.path, tag);
  };

  if (!isViewerOpen || !currentImage) return null;

  return (
    <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-[1000]" onClick={closeViewer}>
      <button
        className="absolute top-5 right-5 w-10 h-10 rounded-full bg-bg-secondary text-text-primary flex items-center justify-center text-xl hover:bg-bg-tertiary transition-colors z-[1001]"
        onClick={closeViewer}
      >
        ×
      </button>

      <button
        className="absolute top-1/2 -translate-y-1/2 left-5 w-12 h-12 rounded-full bg-bg-secondary text-text-primary flex items-center justify-center text-2xl hover:bg-bg-tertiary transition-colors"
        onClick={(e) => {
          e.stopPropagation();
          navigateImage('prev');
        }}
      >
        ‹
      </button>

      <div className="relative max-w-[90vw] max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        <img
          src={`file://${currentImage.path}`}
          alt={currentImage.name}
          className="max-w-full max-h-[90vh] object-contain"
        />
      </div>

      <button
        className="absolute top-1/2 -translate-y-1/2 right-5 w-12 h-12 rounded-full bg-bg-secondary text-text-primary flex items-center justify-center text-2xl hover:bg-bg-tertiary transition-colors"
        onClick={(e) => {
          e.stopPropagation();
          navigateImage('next');
        }}
      >
        ›
      </button>

      <div
        className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-bg-secondary px-5 py-3 rounded-lg flex flex-col gap-2 max-w-[80vw]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="font-medium break-all">{currentImage.name}</div>
        <div className="flex flex-wrap gap-1.5 items-center">
          {currentImage.tags.map((tag) => (
            <span key={tag} className="flex items-center gap-1 px-2 py-1 bg-accent rounded text-xs text-white">
              {tag}
              <button
                className="w-3.5 h-3.5 rounded-full bg-white/20 text-white text-[10px] flex items-center justify-center hover:bg-white/30"
                onClick={() => handleRemoveTag(tag)}
              >
                ×
              </button>
            </span>
          ))}
          <div className="flex gap-1.5">
            <input
              type="text"
              placeholder="添加标签"
              className="px-2 py-1 rounded border border-border bg-bg-tertiary text-text-primary outline-none w-24 focus:border-accent text-xs"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAddTag();
                }
              }}
            />
            <button
              className="px-3 py-1 rounded bg-bg-tertiary text-text-primary border border-border hover:bg-border transition-colors text-xs"
              onClick={handleAddTag}
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageViewer;
