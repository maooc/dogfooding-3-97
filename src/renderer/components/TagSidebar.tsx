import React from 'react'
import { useStore } from '../store'

export const TagSidebar: React.FC = () => {
  const { tagData, selectedTags, toggleTag } = useStore()

  const tagCounts: Record<string, number> = {}
  Object.values(tagData.images).forEach((tags) => {
    tags.forEach((tag) => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1
    })
  })

  return (
    <aside className="w-64 bg-gray-800 border-r border-gray-700 p-4 overflow-y-auto">
      <h2 className="text-lg font-semibold mb-4 text-gray-200">标签筛选</h2>

      {tagData.allTags.length === 0 ? (
        <p className="text-sm text-gray-500">
          暂无标签，点击图片添加标签吧~
        </p>
      ) : (
        <div className="space-y-2">
          {tagData.allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center justify-between ${
                selectedTags.includes(tag)
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
              }`}
            >
              <span className="truncate">{tag}</span>
              <span className="text-xs opacity-70">({tagCounts[tag] || 0})</span>
            </button>
          ))}
        </div>
      )}

      {selectedTags.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-medium text-gray-400 mb-2">已筛选标签:</h3>
          <div className="flex flex-wrap gap-1">
            {selectedTags.map((tag) => (
              <span
                key={tag}
                className="tag-badge active"
                onClick={() => toggleTag(tag)}
              >
                {tag} ×
              </span>
            ))}
          </div>
        </div>
      )}
    </aside>
  )
}
