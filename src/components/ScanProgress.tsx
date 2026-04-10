import React from 'react';
import { Loader2 } from 'lucide-react';
import { useLibraryStore } from '../store/useLibraryStore';

const ScanProgress: React.FC = () => {
  const { scanProgress } = useLibraryStore();

  if (!scanProgress) return null;

  const percentage = scanProgress.total > 0 
    ? Math.round((scanProgress.current / scanProgress.total) * 100) 
    : 0;

  return (
    <div className="bg-blue-50 border-b border-blue-100 px-4 py-3">
      <div className="flex items-center gap-3">
        <Loader2 className="w-5 h-5 text-blue-500 loading-spinner" />
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-blue-900">
              正在扫描图片...
            </span>
            <span className="text-sm text-blue-700">
              {scanProgress.current} / {scanProgress.total}
            </span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="text-xs text-blue-600 mt-1 truncate">
            {scanProgress.currentFile}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ScanProgress;
