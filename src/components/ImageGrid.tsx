import React, { useEffect, useState, useCallback } from 'react';
import { useLibraryStore } from '../store/useLibraryStore';
import ImageCard from './ImageCard';

const ImageGrid: React.FC = () => {
  const {
    thumbnailSize,
    getFilteredImages,
    setSelectedImageIndex,
    setIsImageViewerOpen,
  } = useLibraryStore();

  const images = getFilteredImages();
  const [thumbnailPaths, setThumbnailPaths] = useState<Record<string, string>>({});

  // 生成缩略图
  useEffect(() => {
    const generateThumbnails = async () => {
      const paths: Record<string, string> = {};
      
      for (const image of images) {
        try {
          const thumbnailPath = await window.electronAPI.generateThumbnail(
            image.path,
            thumbnailSize
          );
          paths[image.id] = `file://${thumbnailPath}`;
        } catch (error) {
          console.error(`Failed to generate thumbnail for ${image.path}:`, error);
          // 如果缩略图生成失败，使用原图
          paths[image.id] = `file://${image.path}`;
        }
      }
      
      setThumbnailPaths(paths);
    };

    generateThumbnails();
  }, [images, thumbnailSize]);

  const handleImageClick = useCallback((index: number) => {
    setSelectedImageIndex(index);
    setIsImageViewerOpen(true);
  }, [setSelectedImageIndex, setIsImageViewerOpen]);

  const getGridClass = () => {
    switch (thumbnailSize) {
      case 'small':
        return 'image-grid-small';
      case 'large':
        return 'image-grid-large';
      default:
        return 'image-grid-medium';
    }
  };

  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500">
        <svg
          className="w-16 h-16 mb-4 text-gray-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <p className="text-lg font-medium">没有找到图片</p>
        <p className="text-sm mt-1">尝试调整搜索条件或添加新图片</p>
      </div>
    );
  }

  return (
    <div className={`image-grid ${getGridClass()} overflow-y-auto h-full`}>
      {images.map((image, index) => (
        <ImageCard
          key={image.id}
          image={image}
          thumbnailUrl={thumbnailPaths[image.id]}
          onClick={() => handleImageClick(index)}
        />
      ))}
    </div>
  );
};

export default ImageGrid;
