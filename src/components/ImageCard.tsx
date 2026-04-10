import React from 'react';
import { Tag } from 'lucide-react';
import type { ImageInfo } from '../types';
import { useLibraryStore } from '../store/useLibraryStore';

interface ImageCardProps {
  image: ImageInfo;
  thumbnailUrl?: string;
  onClick: () => void;
}

const ImageCard: React.FC<ImageCardProps> = ({ image, thumbnailUrl, onClick }) => {
  const { getImageTags } = useLibraryStore();
  const tags = getImageTags(image.id);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="image-card group" onClick={onClick}>
      <img
        src={thumbnailUrl || `file://${image.path}`}
        alt={image.filename}
        loading="lazy"
        className="transition-transform duration-300 group-hover:scale-105"
      />
      
      {/* 悬停时显示的遮罩层 */}
      <div className="image-card-overlay">
        <p className="text-white text-sm font-medium truncate">
          {image.filename}
        </p>
        <p className="text-white/70 text-xs mt-0.5">
          {formatFileSize(image.size)}
          {image.width > 0 && image.height > 0 && (
            <span className="ml-2">{image.width}×{image.height}</span>
          )}
        </p>
        
        {/* 标签预览 */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {tags.slice(0, 3).map(tag => (
              <span
                key={tag}
                className="tag tag-small"
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="tag tag-small bg-gray-500">
                +{tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageCard;
