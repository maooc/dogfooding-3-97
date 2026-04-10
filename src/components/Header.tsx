import React from 'react';
import { FolderOpen, RefreshCw, Search, Grid3X3, Grid2X2, LayoutGrid } from 'lucide-react';
import { useLibraryStore } from '../store/useLibraryStore';
import type { ThumbnailSize } from '../types';

interface HeaderProps {
  onSelectFolder: () => void;
  onRescan: () => void;
  isScanning: boolean;
}

const Header: React.FC<HeaderProps> = ({ onSelectFolder, onRescan, isScanning }) => {
  const { 
    folderPath, 
    images, 
    searchQuery, 
    setSearchQuery, 
    thumbnailSize, 
    setThumbnailSize 
  } = useLibraryStore();

  const sizeButtons: { size: ThumbnailSize; icon: React.ReactNode; label: string }[] = [
    { size: 'small', icon: <Grid3X3 className="w-4 h-4" />, label: '小' },
    { size: 'medium', icon: <Grid2X2 className="w-4 h-4" />, label: '中' },
    { size: 'large', icon: <LayoutGrid className="w-4 h-4" />, label: '大' },
  ];

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        {/* 左侧：Logo 和文件夹信息 */}
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-gray-900">PicCollector</h1>
          {folderPath && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span className="truncate max-w-xs">{folderPath}</span>
              <span className="text-gray-400">|</span>
              <span>{images.length} 张图片</span>
            </div>
          )}
        </div>

        {/* 中间：搜索框 */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索图片文件名或标签..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
            />
          </div>
        </div>

        {/* 右侧：工具栏 */}
        <div className="flex items-center gap-2">
          {/* 缩略图大小切换 */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            {sizeButtons.map(({ size, icon, label }) => (
              <button
                key={size}
                onClick={() => setThumbnailSize(size)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  thumbnailSize === size
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
                title={`${label}图`}
              >
                {icon}
              </button>
            ))}
          </div>

          <div className="w-px h-6 bg-gray-300 mx-2" />

          {/* 重新扫描按钮 */}
          <button
            onClick={onRescan}
            disabled={isScanning}
            className="btn btn-secondary"
            title="重新扫描"
          >
            <RefreshCw className={`w-4 h-4 ${isScanning ? 'loading-spinner' : ''}`} />
            重新扫描
          </button>

          {/* 切换文件夹按钮 */}
          <button
            onClick={onSelectFolder}
            disabled={isScanning}
            className="btn btn-primary"
          >
            <FolderOpen className="w-4 h-4" />
            切换文件夹
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
