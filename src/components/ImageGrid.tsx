import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { ImageItem } from '../types';

interface ImageCardProps {
  image: ImageItem;
  index: number;
  size: number;
  onClick: (index: number) => void;
}

const ImageCard: React.FC<ImageCardProps> = ({ image, index, size, onClick }) => {
  const [thumbnailUrl, setThumbnailUrl] = useState<string>('');
  const libraryPath = useStore((state) => state.libraryPath);

  useEffect(() => {
    let mounted = true;
    
    const loadThumbnail = async () => {
      if (!libraryPath) return;
      
      try {
        const thumbnailPath = await window.electronAPI.getThumbnail(image.path, libraryPath);
        
        if (thumbnailPath) {
          if (mounted) {
            setThumbnailUrl(`file://${thumbnailPath}`);
          }
        } else {
          const generatedPath = await window.electronAPI.generateThumbnail(image.path, libraryPath);
          if (mounted) {
            setThumbnailUrl(`file://${generatedPath}`);
          }
        }
      } catch (error) {
        console.error('Failed to load thumbnail:', error);
        if (mounted) {
          setThumbnailUrl(`file://${image.path}`);
        }
      }
    };

    loadThumbnail();

    return () => {
      mounted = false;
    };
  }, [image.path, libraryPath]);

  return (
    <div
      className="relative rounded-lg overflow-hidden bg-bg-secondary cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg group"
      style={{ width: size, height: size }}
      onClick={() => onClick(index)}
    >
      {thumbnailUrl ? (
        <img src={thumbnailUrl} alt={image.name} loading="lazy" className="w-full h-full object-cover block" />
      ) : (
        <div className="w-full h-full bg-bg-tertiary flex items-center justify-center text-text-secondary text-xs">
          加载中...
        </div>
      )}
      {image.tags.length > 0 && (
        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-wrap gap-1">
          {image.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-accent rounded text-white">{tag}</span>
          ))}
          {image.tags.length > 3 && (
            <span className="text-[10px] px-1.5 py-0.5 bg-accent rounded text-white">+{image.tags.length - 3}</span>
          )}
        </div>
      )}
    </div>
  );
};

const ImageGrid: React.FC = () => {
  const { filteredImages, thumbnailSize, openViewer } = useStore();

  if (filteredImages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-text-secondary gap-4">
        <svg className="w-16 h-16 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21,15 16,10 5,21" />
        </svg>
        <p>暂无图片</p>
      </div>
    );
  }

  const gridColumns = Math.max(2, Math.floor((window.innerWidth - 250) / (thumbnailSize + 12)));

  return (
    <div
      className="grid gap-3"
      style={{
        gridTemplateColumns: `repeat(${gridColumns}, ${thumbnailSize}px)`,
      }}
    >
      {filteredImages.map((image, index) => (
        <ImageCard
          key={image.path}
          image={image}
          index={index}
          size={thumbnailSize}
          onClick={openViewer}
        />
      ))}
    </div>
  );
};

export default ImageGrid;
