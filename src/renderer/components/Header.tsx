import React from 'react'
import { useStore } from '../store'

export const Header: React.FC = () => {
  const {
    config,
    isScanning,
    scanProgress,
    thumbnailSize,
    searchQuery,
    setThumbnailSize,
    setSearchQuery,
    setIsScanning,
    setImages,
    setScanProgress,
    setTagData,
    setThumbnail,
    setConfig
  } = useStore()

  const handleSelectFolder = async () => {
    const folderPath = await window.electronAPI.selectFolder()
    if (folderPath) {
      setIsScanning(true)
      setScanProgress({ current: 0, total: 0, fileName: '' })

      const removeListener = window.electronAPI.onScanProgress((progress) => {
        setScanProgress(progress)
      })

      const images = await window.electronAPI.scanImages(folderPath)
      const tagData = await window.electronAPI.loadTags(folderPath)

      removeListener()

      const newConfig = {
        ...config,
        libraryPath: folderPath
      }
      setConfig(newConfig)
      await window.electronAPI.saveConfig(newConfig)

      setImages(images)
      setTagData(tagData)
      setIsScanning(false)
      setScanProgress(null)

      images.forEach(async (image) => {
        const thumbnailPath = await window.electronAPI.getThumbnail(
          image,
          folderPath
        )
        setThumbnail(image.id, thumbnailPath)
      })
    }
  }

  return (
    <header className="bg-gray-800 border-b border-gray-700 p-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-indigo-400">📸 PicCollector</h1>
          <button
            onClick={handleSelectFolder}
            disabled={isScanning}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 rounded-lg font-medium transition-colors"
          >
            {config.libraryPath ? '更换图片库' : '选择图片库文件夹'}
          </button>
          {config.libraryPath && (
            <span className="text-sm text-gray-400 truncate max-w-xs" title={config.libraryPath}>
              📂 {config.libraryPath}
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 flex-1 max-w-md">
          <input
            type="text"
            placeholder="搜索图片文件名..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400">缩略图大小:</span>
          <input
            type="range"
            min="100"
            max="400"
            value={thumbnailSize}
            onChange={(e) => setThumbnailSize(Number(e.target.value))}
            className="w-32"
          />
          <span className="text-sm text-gray-400 w-12">{thumbnailSize}px</span>
        </div>
      </div>

      {isScanning && scanProgress && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
            <span>正在扫描: {scanProgress.fileName}</span>
            <span>
              {scanProgress.current} / {scanProgress.total}
            </span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${(scanProgress.current / (scanProgress.total || 1)) * 100}%`
              }}
            />
          </div>
        </div>
      )}
    </header>
  )
}
