import React, { useEffect } from 'react'
import { useStore } from './store'
import { Header } from './components/Header'
import { TagSidebar } from './components/TagSidebar'
import { ImageGrid } from './components/ImageGrid'
import { ImageViewer } from './components/ImageViewer'

const App: React.FC = () => {
  const { setConfig, setImages, setTagData, setThumbnail, config } = useStore()

  useEffect(() => {
    const loadSavedConfig = async () => {
      const savedConfig = await window.electronAPI.getConfig()
      setConfig(savedConfig)

      if (savedConfig.libraryPath) {
        const tagData = await window.electronAPI.loadTags(savedConfig.libraryPath)
        setTagData(tagData)

        const images = await window.electronAPI.scanImages(savedConfig.libraryPath)
        setImages(images)

        images.forEach(async (image) => {
          const thumbnailPath = await window.electronAPI.getThumbnail(
            image,
            savedConfig.libraryPath!
          )
          setThumbnail(image.id, thumbnailPath)
        })
      }
    }

    loadSavedConfig()
  }, [])

  useEffect(() => {
    if (config.libraryPath) {
      window.electronAPI.saveConfig(config)
    }
  }, [config])

  return (
    <div className="h-screen flex flex-col">
      <Header />
      <div className="flex-1 flex overflow-hidden">
        <TagSidebar />
        <ImageGrid />
      </div>
      <ImageViewer />
    </div>
  )
}

export default App
