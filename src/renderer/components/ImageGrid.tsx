import React from 'react'
import { useStore } from '../store'
import { ImageItem } from '../../shared/types'

interface ImageCardProps {
  image: ImageItem
  index: number
  thumbnailSize: number
}

const ImageCard: React.FC<ImageCardProps> = ({ image, index, thumbnailSize }) => {
  const { thumbnails, setSelectedImage } = useStore()
  const thumbnail = thumbnails[image.id]

  return (
    <div
      className="image-card"
      style={{
        width: thumbnailSize,
        height: thumbnailSize
      }}
      onClick={() => setSelectedImage(image, index)}
    >
      {thumbnail ? (
        <img src={`file://${thumbnail}`} alt={image.fileName} loading="lazy" />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gray-700">
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {image.tags.length > 0 && (
        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
          <div className="flex flex-wrap gap-1">
            {image.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-xs px-2 py-0.5 bg-indigo-600 rounded-full"
              >
                {tag}
              </span>
            ))}
            {image.tags.length > 3 && (
              <span className="text-xs px-2 py-0.5 bg-gray-600 rounded-full">
                +{image.tags.length - 3}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export const ImageGrid: React.FC = () => {
  const { filteredImages, thumbnailSize, isScanning } = useStore()

  if (isScanning) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">正在扫描图片库...</p>
        </div>
      </div>
    )
  }

  if (filteredImages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-gray-400">
          <div className="text-6xl mb-4">🖼️</div>
          <p className="text-xl mb-2">暂无图片</p>
          <p className="text-sm">点击上方按钮选择图片库文件夹开始使用</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-auto p-4">
      <div className="mb-4 text-sm text-gray-400">
        共 {filteredImages.length} 张图片
      </div>
      <div
        className="grid gap-3"
        style={{
          gridTemplateColumns: `repeat(auto-fill, minmax(${thumbnailSize}px, 1fr))`
        }}
      >
        {filteredImages.map((image, index) => (
          <ImageCard
            key={image.id}
            image={image}
            index={index}
            thumbnailSize={thumbnailSize}
          />
        ))}
      </div>
    </div>
  )
}
