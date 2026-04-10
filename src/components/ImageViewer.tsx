import React, { useEffect, useState, useCallback } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Tag,
  Plus,
  ExternalLink,
  FolderOpen,
  Trash2,
} from 'lucide-react';
import { useLibraryStore } from '../store/useLibraryStore';

const ImageViewer: React.FC = () => {
  const {
    getFilteredImages,
    selectedImageIndex,
    setSelectedImageIndex,
    setIsImageViewerOpen,
    addTagToImage,
    removeTagFromImage,
    getImageTags,
  } = useLibraryStore();

  const images = getFilteredImages();
  const currentImage = selectedImageIndex !== null ? images[selectedImageIndex] : null;
  const [newTag, setNewTag] = useState('');
  const [isTagInputVisible, setIsTagInputVisible] = useState(false);

  // 键盘导航
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          setIsImageViewerOpen(false);
          break;
        case 'ArrowLeft':
          goToPrevious();
          break;
        case 'ArrowRight':
          goToNext();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImageIndex, images.length]);

  const goToPrevious = useCallback(() => {
    if (selectedImageIndex === null || selectedImageIndex === 0) return;
    setSelectedImageIndex(selectedImageIndex - 1);
  }, [selectedImageIndex, setSelectedImageIndex]);

  const goToNext = useCallback(() => {
    if (selectedImageIndex === null || selectedImageIndex >= images.length - 1) return;
    setSelectedImageIndex(selectedImageIndex + 1);
  }, [selectedImageIndex, images.length, setSelectedImageIndex]);

  const handleAddTag = () => {
    if (!currentImage || !newTag.trim()) return;
    addTagToImage(currentImage.id, newTag.trim());
    setNewTag('');
    setIsTagInputVisible(false);
  };

  const handleRemoveTag = (tag: string) => {
    if (!currentImage) return;
    removeTagFromImage(currentImage.id, tag);
  };

  const handleOpenImage = () => {
    if (!currentImage) return;
    window.electronAPI.openImage(currentImage.path);
  };

  const handleRevealInFinder = () => {
    if (!currentImage) return;
    window.electronAPI.revealInFinder(currentImage.path);
  };

  if (!currentImage) return null;

  const tags = getImageTags(currentImage.id);
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex">
      {/* 关闭按钮 */}
      <button
        onClick={() => setIsImageViewerOpen(false)}
        className="absolute top-4 right-4 z-10 p-2 text-white/70 hover:text-white bg-black/50 rounded-lg transition-colors"
      >
        <X className="w-6 h-6" />
      </button>

      {/* 左箭头 */}
      <button
        onClick={goToPrevious}
        disabled={selectedImageIndex === 0}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-2 text-white/70 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed bg-black/50 rounded-lg transition-colors"
      >
        <ChevronLeft className="w-8 h-8" />
      </button>

      {/* 右箭头 */}
      <button
        onClick={goToNext}
        disabled={selectedImageIndex === images.length - 1}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-10 p-2 text-white/70 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed bg-black/50 rounded-lg transition-colors"
      >
        <ChevronRight className="w-8 h-8" />
      </button>

      {/* 图片显示区域 */}
      <div className="flex-1 flex items-center justify-center p-16">
        <img
          src={`file://${currentImage.path}`}
          alt={currentImage.filename}
          className="max-w-full max-h-full object-contain"
        />
      </div>

      {/* 右侧信息面板 */}
      <div className="w-80 bg-gray-900 text-white p-6 flex flex-col">
        <h3 className="text-lg font-semibold mb-4 break-all">
          {currentImage.filename}
        </h3>

        <div className="space-y-3 text-sm text-gray-400 mb-6">
          <p>格式: {currentImage.extension.toUpperCase()}</p>
          <p>大小: {formatFileSize(currentImage.size)}</p>
          {currentImage.width > 0 && currentImage.height > 0 && (
            <p>尺寸: {currentImage.width} × {currentImage.height}</p>
          )}
          <p className="break-all">路径: {currentImage.path}</p>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={handleOpenImage}
            className="flex-1 btn bg-gray-800 hover:bg-gray-700 text-white text-sm"
          >
            <ExternalLink className="w-4 h-4" />
            打开
          </button>
          <button
            onClick={handleRevealInFinder}
            className="flex-1 btn bg-gray-800 hover:bg-gray-700 text-white text-sm"
          >
            <FolderOpen className="w-4 h-4" />
            定位
          </button>
        </div>

        {/* 标签区域 */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium flex items-center gap-2">
              <Tag className="w-4 h-4" />
              标签
            </h4>
            <button
              onClick={() => setIsTagInputVisible(!isTagInputVisible)}
              className="text-blue-400 hover:text-blue-300 text-sm flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              添加
            </button>
          </div>

          {isTagInputVisible && (
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                placeholder="输入标签..."
                className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                autoFocus
              />
              <button
                onClick={handleAddTag}
                className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm font-medium"
              >
                确定
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {tags.length === 0 ? (
              <p className="text-gray-500 text-sm">暂无标签</p>
            ) : (
              tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600/30 text-blue-300 rounded-full text-sm"
                >
                  {tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))
            )}
          </div>
        </div>

        {/* 图片计数 */}
        <div className="mt-6 pt-4 border-t border-gray-800 text-center text-sm text-gray-500">
          {selectedImageIndex !== null ? selectedImageIndex + 1 : 0} / {images.length}
        </div>
      </div>
    </div>
  );
};

export default ImageViewer;
