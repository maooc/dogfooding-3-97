import React from 'react';
import { FolderOpen, ImageIcon } from 'lucide-react';

interface WelcomeScreenProps {
  onSelectFolder: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSelectFolder }) => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center max-w-md mx-auto p-8">
        <div className="w-24 h-24 mx-auto mb-6 bg-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
          <ImageIcon className="w-12 h-12 text-white" />
        </div>
        
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          PicCollector
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          本地图片收藏管理器，帮你轻松整理和查找图片素材
        </p>
        
        <button
          onClick={onSelectFolder}
          className="btn btn-primary text-lg px-8 py-4 shadow-lg hover:shadow-xl transition-shadow"
        >
          <FolderOpen className="w-5 h-5" />
          选择图片库文件夹
        </button>
        
        <p className="mt-6 text-sm text-gray-500">
          支持 JPG、PNG、WebP、GIF 格式
        </p>
      </div>
    </div>
  );
};

export default WelcomeScreen;
