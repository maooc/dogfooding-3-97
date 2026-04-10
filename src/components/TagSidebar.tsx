import React from 'react';
import { useStore } from '../store/useStore';

const TagSidebar: React.FC = () => {
  const { allTags, selectedTag, setSelectedTag, applyFilters, images } = useStore();

  const getTagCount = (tag: string): number => {
    return images.filter((img) => img.tags.includes(tag)).length;
  };

  const handleTagClick = (tag: string) => {
    if (selectedTag === tag) {
      setSelectedTag(null);
    } else {
      setSelectedTag(tag);
    }
    applyFilters();
  };

  const handleClearFilter = () => {
    setSelectedTag(null);
    applyFilters();
  };

  if (allTags.length === 0) {
    return (
      <div className="w-[200px] bg-bg-secondary border-r border-border p-4 overflow-y-auto shrink-0">
        <h3 className="text-xs uppercase text-text-secondary mb-3 tracking-wide">标签</h3>
        <p className="text-text-secondary text-[13px]">
          暂无标签，点击图片添加标签
        </p>
      </div>
    );
  }

  return (
    <div className="w-[200px] bg-bg-secondary border-r border-border p-4 overflow-y-auto shrink-0">
      <h3 className="text-xs uppercase text-text-secondary mb-3 tracking-wide">标签</h3>
      <div className="flex flex-col gap-1">
        <div
          className={`flex items-center justify-between px-3 py-2 rounded cursor-pointer transition-colors ${
            selectedTag === null ? 'bg-accent text-white' : 'hover:bg-bg-tertiary'
          }`}
          onClick={handleClearFilter}
        >
          <span>全部</span>
          <span className={`text-xs ${selectedTag === null ? 'text-white/80' : 'text-text-secondary'}`}>
            {images.length}
          </span>
        </div>
        {allTags.map((tag) => (
          <div
            key={tag}
            className={`flex items-center justify-between px-3 py-2 rounded cursor-pointer transition-colors ${
              selectedTag === tag ? 'bg-accent text-white' : 'hover:bg-bg-tertiary'
            }`}
            onClick={() => handleTagClick(tag)}
          >
            <span>{tag}</span>
            <span className={`text-xs ${selectedTag === tag ? 'text-white/80' : 'text-text-secondary'}`}>
              {getTagCount(tag)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TagSidebar;
