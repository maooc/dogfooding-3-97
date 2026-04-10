import React, { useEffect, useCallback } from 'react';
import { useLibraryStore } from './store/useLibraryStore';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ImageGrid from './components/ImageGrid';
import ImageViewer from './components/ImageViewer';
import ScanProgress from './components/ScanProgress';
import WelcomeScreen from './components/WelcomeScreen';

declare global {
  interface Window {
    electronAPI: {
      selectFolder: () => Promise<string | null>;
      getCurrentFolder: () => Promise<string | null>;
      scanLibrary: (folderPath: string) => Promise<{
        version: string;
        images: Array<{
          id: string;
          path: string;
          filename: string;
          extension: string;
          size: number;
          modifiedTime: number;
          thumbnailPath: string;
          width: number;
          height: number;
        }>;
        tags: Record<string, string[]>;
        scanTime: number;
      }>;
      onScanProgress: (callback: (progress: { current: number; total: number; currentFile: string }) => void) => () => void;
      loadLibrary: (folderPath: string) => Promise<{
        version: string;
        images: Array<{
          id: string;
          path: string;
          filename: string;
          extension: string;
          size: number;
          modifiedTime: number;
          thumbnailPath: string;
          width: number;
          height: number;
        }>;
        tags: Record<string, string[]>;
        scanTime: number;
      } | null>;
      generateThumbnail: (imagePath: string, size: 'small' | 'medium' | 'large') => Promise<string>;
      getThumbnailPath: (imagePath: string, size: 'small' | 'medium' | 'large') => string;
      saveTags: (folderPath: string, imageId: string, tags: string[]) => Promise<void>;
      removeTag: (folderPath: string, imageId: string, tag: string) => Promise<void>;
      openImage: (imagePath: string) => Promise<void>;
      revealInFinder: (imagePath: string) => Promise<void>;
    };
  }
}

const App: React.FC = () => {
  const {
    folderPath,
    isScanning,
    isImageViewerOpen,
    setFolderPath,
    setIsScanning,
    setScanProgress,
    loadLibraryData,
  } = useLibraryStore();

  // 监听扫描进度
  useEffect(() => {
    const unsubscribe = window.electronAPI.onScanProgress((progress) => {
      setScanProgress(progress);
    });
    return unsubscribe;
  }, [setScanProgress]);

  // 选择文件夹
  const handleSelectFolder = useCallback(async () => {
    const path = await window.electronAPI.selectFolder();
    if (path) {
      setFolderPath(path);
      // 尝试加载现有数据
      const existingData = await window.electronAPI.loadLibrary(path);
      if (existingData) {
        loadLibraryData(existingData);
      }
      // 开始扫描
      setIsScanning(true);
      try {
        const data = await window.electronAPI.scanLibrary(path);
        loadLibraryData(data);
      } catch (error) {
        console.error('Scan failed:', error);
      } finally {
        setIsScanning(false);
        setScanProgress(null);
      }
    }
  }, [setFolderPath, loadLibraryData, setIsScanning, setScanProgress]);

  // 重新扫描
  const handleRescan = useCallback(async () => {
    if (!folderPath) return;
    setIsScanning(true);
    try {
      const data = await window.electronAPI.scanLibrary(folderPath);
      loadLibraryData(data);
    } catch (error) {
      console.error('Rescan failed:', error);
    } finally {
      setIsScanning(false);
      setScanProgress(null);
    }
  }, [folderPath, loadLibraryData, setIsScanning, setScanProgress]);

  // 检查是否有保存的文件夹
  useEffect(() => {
    const checkSavedFolder = async () => {
      const savedFolder = await window.electronAPI.getCurrentFolder();
      if (savedFolder) {
        setFolderPath(savedFolder);
        const existingData = await window.electronAPI.loadLibrary(savedFolder);
        if (existingData) {
          loadLibraryData(existingData);
        }
      }
    };
    checkSavedFolder();
  }, [setFolderPath, loadLibraryData]);

  if (!folderPath) {
    return <WelcomeScreen onSelectFolder={handleSelectFolder} />;
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header 
        onSelectFolder={handleSelectFolder} 
        onRescan={handleRescan}
        isScanning={isScanning}
      />
      
      {isScanning && <ScanProgress />}
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-hidden">
          <ImageGrid />
        </main>
      </div>
      
      {isImageViewerOpen && <ImageViewer />}
    </div>
  );
};

export default App;
