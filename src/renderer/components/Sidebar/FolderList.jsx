import React, { useState } from 'react'
import FolderItem from './FolderItem'
import FolderNameModal from '../Modals/FolderNameModal'
import Button from '../shared/Button'
import { PlusIcon } from '../shared/Icon'

const FolderList = ({ folders, setFolders, activeFolder, setActiveFolder }) => {
  const [showCreateModal, setShowCreateModal] = useState(false)

  const handleCreateFolder = (name) => {
    const newFolder = {
      id: generateId(),
      name,
      createdAt: new Date().toISOString(),
      photos: []
    }

    setFolders([...folders, newFolder])
    setActiveFolder(newFolder.id)
    setShowCreateModal(false)
  }

  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  return (
    <div className="p-4">
      {/* Add folder button */}
      <Button
        onClick={() => setShowCreateModal(true)}
        variant="primary"
        className="w-full mb-4 flex items-center justify-center gap-2"
      >
        <PlusIcon className="w-5 h-5" />
        Add Folder
      </Button>

      {/* Folder list */}
      {folders.length === 0 ? (
        <div className="text-center text-gray-500 text-sm mt-8">
          <p>No folders yet</p>
          <p className="mt-1">Create one to get started</p>
        </div>
      ) : (
        <div className="space-y-2">
          {folders.map(folder => (
            <FolderItem
              key={folder.id}
              folder={folder}
              isActive={folder.id === activeFolder}
              onClick={() => setActiveFolder(folder.id)}
              onDelete={() => {
                // Handle delete will be in FolderItem
              }}
              folders={folders}
              setFolders={setFolders}
              activeFolder={activeFolder}
              setActiveFolder={setActiveFolder}
            />
          ))}
        </div>
      )}

      {/* Create folder modal */}
      {showCreateModal && (
        <FolderNameModal
          title="Create Folder"
          onConfirm={handleCreateFolder}
          onCancel={() => setShowCreateModal(false)}
          existingNames={folders.map(f => f.name)}
        />
      )}
    </div>
  )
}

export default FolderList
