import React from 'react';
import { useStore } from '../store/useStore';

const Toolbar: React.FC = () => {
  const {
    libraryPath,
    searchQuery,
    setSearchQuery,
    thumbnailSize,
    setThumbnailSize,
    loadLibrary,
    isLoading,
  } = useStore();

  const handleSelectFolder = async () => {
    const folder = await window.electronAPI.selectFolder();
    if (folder) {
      await loadLibrary(folder);
    }
  };

  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-bg-secondary border-b border-border shrink-0">
      <button
        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md font-medium bg-accent text-white hover:bg-accent-hover transition-colors disabled:opacity-50"
        onClick={handleSelectFolder}
        disabled={isLoading}
      >
        {isLoading ? '加载中...' : libraryPath ? '切换图片库' : '选择图片库'}
      </button>

      <div className="flex items-center gap-2 bg-bg-tertiary rounded-md px-3 py-2 flex-1 max-w-md">
        <svg
          className="w-4 h-4 text-text-secondary"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder="搜索文件名..."
          className="bg-transparent border-none outline-none text-text-primary w-full placeholder:text-text-secondary"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="flex items-center gap-2">
        <svg
          className="w-4 h-4 text-text-secondary"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        <input
          type="range"
          min="100"
          max="300"
          step="10"
          className="w-24 accent-accent"
          value={thumbnailSize}
          onChange={(e) => setThumbnailSize(Number(e.target.value))}
        />
        <svg
          className="w-4 h-4 text-text-secondary"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </div>

      {libraryPath && (
        <span className="text-text-secondary text-xs">
          {libraryPath}
        </span>
      )}
    </div>
  );
};

export default Toolbar;
