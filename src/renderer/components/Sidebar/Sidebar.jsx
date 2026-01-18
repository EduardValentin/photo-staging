import React from 'react'
import FolderList from './FolderList'
import { ChevronLeftIcon, ChevronRightIcon } from '../shared/Icon'

const Sidebar = ({ folders, setFolders, activeFolder, setActiveFolder, collapsed, setCollapsed }) => {
  if (collapsed) {
    return (
      <div className="w-16 bg-white border-l border-gray-200 flex items-start justify-center pt-4">
        <button
          onClick={() => setCollapsed(false)}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          title="Expand sidebar"
        >
          <ChevronLeftIcon className="w-6 h-6 text-gray-600" />
        </button>
      </div>
    )
  }

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">Folders</h2>
        <button
          onClick={() => setCollapsed(true)}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          title="Collapse sidebar"
        >
          <ChevronRightIcon className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Folder list */}
      <div className="flex-1 overflow-y-auto">
        <FolderList
          folders={folders}
          setFolders={setFolders}
          activeFolder={activeFolder}
          setActiveFolder={setActiveFolder}
        />
      </div>
    </div>
  )
}

export default Sidebar
