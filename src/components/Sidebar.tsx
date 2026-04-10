import React from 'react';
import { Tag, X } from 'lucide-react';
import { useLibraryStore } from '../store/useLibraryStore';

const Sidebar: React.FC = () => {
  const { 
    selectedTags, 
    toggleTag, 
    setSelectedTags,
    getAllTags 
  } = useLibraryStore();

  const allTags = getAllTags();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <Tag className="w-4 h-4" />
            标签筛选
          </h2>
          {selectedTags.length > 0 && (
            <button
              onClick={() => setSelectedTags([])}
              className="text-xs text-blue-600 hover:text-blue-700"
            >
              清除全部
            </button>
          )}
        </div>
        {selectedTags.length > 0 && (
          <p className="text-xs text-gray-500 mt-1">
            已选择 {selectedTags.length} 个标签
          </p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {allTags.length === 0 ? (
          <div className="text-center py-8">
            <Tag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">暂无标签</p>
            <p className="text-xs text-gray-400 mt-1">
              在图片上添加标签后即可筛选
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {allTags.map(tag => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    isSelected
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tag}
                  {isSelected && <X className="w-3 h-3" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-200">
        <p className="text-xs text-gray-500">
          点击标签进行筛选，再次点击取消选择
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
