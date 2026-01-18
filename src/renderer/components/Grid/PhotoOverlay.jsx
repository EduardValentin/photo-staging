import React, { useState } from 'react'
import { XIcon, TrashIcon } from '../shared/Icon'
import ConfirmModal from '../Modals/ConfirmModal'

const PhotoOverlay = ({ photo, folder, folders, setFolders }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const handleEliminateToggle = () => {
    const updatedFolders = folders.map(f => {
      if (f.id === folder.id) {
        const updatedPhotos = f.photos.map(p => {
          if (p.id === photo.id) {
            return { ...p, eliminated: !p.eliminated }
          }
          return p
        })
        return { ...f, photos: updatedPhotos }
      }
      return f
    })

    setFolders(updatedFolders)
  }

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true)
  }

  const handleDeleteConfirm = async () => {
    try {
      // Delete photo file
      await window.electronAPI.deletePhoto(photo.fileName)

      // Remove from folder
      const updatedFolders = folders.map(f => {
        if (f.id === folder.id) {
          return {
            ...f,
            photos: f.photos.filter(p => p.id !== photo.id)
          }
        }
        return f
      })

      setFolders(updatedFolders)
      setShowDeleteConfirm(false)
    } catch (error) {
      console.error('Failed to delete photo:', error)
      alert('Failed to delete photo')
    }
  }

  return (
    <>
      <div className="absolute inset-0 bg-black/60 flex">
        {/* Left half - Eliminate toggle */}
        <button
          className={`flex-1 flex items-center justify-center transition-colors ${
            photo.eliminated
              ? 'bg-red-600/40 hover:bg-red-600/60'
              : 'hover:bg-black/20'
          }`}
          onClick={handleEliminateToggle}
        >
          <XIcon className="w-12 h-12 text-white" />
        </button>

        {/* Right half - Delete */}
        <button
          className="flex-1 flex items-center justify-center hover:bg-red-600/60 transition-colors"
          onClick={handleDeleteClick}
        >
          <TrashIcon className="w-12 h-12 text-white" />
        </button>
      </div>

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <ConfirmModal
          title="Delete Photo"
          message="Are you sure you want to delete this photo? This action is irreversible."
          onConfirm={handleDeleteConfirm}
          onCancel={() => setShowDeleteConfirm(false)}
          confirmText="Delete"
          confirmVariant="danger"
        />
      )}
    </>
  )
}

export default PhotoOverlay
