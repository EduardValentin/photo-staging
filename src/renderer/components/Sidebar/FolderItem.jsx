import React, { useState } from 'react'
import { FolderIcon, TrashIcon } from '../shared/Icon'
import ConfirmModal from '../Modals/ConfirmModal'

const FolderItem = ({ folder, isActive, onClick, folders, setFolders, activeFolder, setActiveFolder }) => {
  const [isHovering, setIsHovering] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleDelete = async (e) => {
    e.stopPropagation() // Prevent folder selection
    setShowDeleteConfirm(true)
  }

  const handleDeleteConfirm = async () => {
    try {
      // Delete all photos in the folder
      const photoFileNames = folder.photos?.map(p => p.fileName) || []
      if (photoFileNames.length > 0) {
        await window.electronAPI.clearPhotos(photoFileNames)
      }

      // Remove folder
      const updatedFolders = folders.filter(f => f.id !== folder.id)
      setFolders(updatedFolders)

      // If this was the active folder, clear active folder
      if (activeFolder === folder.id) {
        setActiveFolder(updatedFolders[0]?.id || null)
      }

      setShowDeleteConfirm(false)
    } catch (error) {
      console.error('Failed to delete folder:', error)
      alert('Failed to delete folder')
    }
  }

  const photoCount = folder.photos?.length || 0

  return (
    <>
      <div
        className={`relative flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
          isActive
            ? 'bg-primary-100 text-primary-900'
            : 'hover:bg-gray-100 text-gray-700'
        }`}
        onClick={onClick}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        {/* Folder icon */}
        <FolderIcon className={`w-5 h-5 ${isActive ? 'text-primary-600' : 'text-gray-500'}`} />

        {/* Folder name and photo count */}
        <div className="flex-1 min-w-0">
          <div className="font-medium truncate">{folder.name}</div>
          <div className={`text-xs ${isActive ? 'text-primary-700' : 'text-gray-500'}`}>
            {photoCount} {photoCount === 1 ? 'photo' : 'photos'}
          </div>
        </div>

        {/* Delete button (show on hover) */}
        {isHovering && (
          <button
            onClick={handleDelete}
            className="p-1.5 rounded hover:bg-red-100 transition-colors group"
            title="Delete folder"
          >
            <TrashIcon className="w-4 h-4 text-gray-500 group-hover:text-red-600" />
          </button>
        )}
      </div>

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <ConfirmModal
          title="Delete Folder"
          message={`Are you sure you want to delete "${folder.name}" and all its photos (${photoCount})? This action is irreversible.`}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setShowDeleteConfirm(false)}
          confirmText="Delete"
          confirmVariant="danger"
        />
      )}
    </>
  )
}

export default FolderItem
