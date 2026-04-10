import React from 'react';
import { useStore } from './store/useStore';
import Toolbar from './components/Toolbar';
import TagSidebar from './components/TagSidebar';
import ImageGrid from './components/ImageGrid';
import ImageViewer from './components/ImageViewer';

const App: React.FC = () => {
  const { libraryPath, isLoading } = useStore();

  if (!libraryPath && !isLoading) {
    return (
      <div className="flex flex-col h-full bg-bg-primary text-text-primary">
        <Toolbar />
        <div className="flex flex-1">
          <div className="flex flex-col items-center justify-center flex-1 text-text-secondary gap-4">
            <svg className="w-16 h-16 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
            <p>请选择一个图片库文件夹开始使用</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-bg-primary text-text-primary">
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">
        <TagSidebar />
        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-10 h-10 border-3 border-border border-t-accent rounded-full animate-spin" />
            </div>
          ) : (
            <ImageGrid />
          )}
        </div>
      </div>
      <ImageViewer />
    </div>
  );
};

export default App;
