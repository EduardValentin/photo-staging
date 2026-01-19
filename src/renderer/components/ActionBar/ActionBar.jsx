import React, { useState } from 'react'
import Button from '../shared/Button'
import { UploadIcon, TrashIcon, GridIcon } from '../shared/Icon'
import ConfirmModal from '../Modals/ConfirmModal'

const ActionBar = ({ folder, folders, setFolders }) => {
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const handleUpload = async () => {
    if (!folder) {
      alert('Please select a folder first')
      return
    }

    const result = await window.electronAPI.openFileDialog()
    if (result.success && !result.canceled) {
      await uploadPhoto(result.filePath)
    }
  }

  const uploadPhoto = async (filePath) => {
    if (!folder) return

    try {
      // Find first empty slot
      const photos = folder.photos || []
      const usedPositions = photos.map(p => p.position)
      const firstEmptyPosition = Array.from({ length: 12 }, (_, i) => i)
        .find(pos => !usedPositions.includes(pos))

      if (firstEmptyPosition === undefined) {
        alert('Grid is full! Remove some photos first.')
        return
      }

      const photoId = generateId()
      const originalName = filePath.split(/[\\/]/).pop()

      // Save photo file
      const result = await window.electronAPI.savePhoto({ filePath, photoId })

      if (result.success) {
        // Add photo to folder
        const newPhoto = {
          id: photoId,
          fileName: result.savedPath,
          originalName,
          position: firstEmptyPosition,
          eliminated: false,
          addedAt: new Date().toISOString()
        }

        const updatedFolders = folders.map(f => {
          if (f.id === folder.id) {
            return {
              ...f,
              photos: [...(f.photos || []), newPhoto]
            }
          }
          return f
        })

        setFolders(updatedFolders)
      }
    } catch (error) {
      console.error('Failed to upload photo:', error)
      alert('Failed to upload photo')
    }
  }

  const handleClearGrid = () => {
    if (!folder || !folder.photos || folder.photos.length === 0) {
      alert('Grid is already empty')
      return
    }

    setShowClearConfirm(true)
  }

  const handleClearConfirm = async () => {
    if (!folder) return

    try {
      // Delete all photo files
      const photoFileNames = folder.photos?.map(p => p.fileName) || []
      if (photoFileNames.length > 0) {
        await window.electronAPI.clearPhotos(photoFileNames)
      }

      // Clear photos from folder
      const updatedFolders = folders.map(f => {
        if (f.id === folder.id) {
          return { ...f, photos: [] }
        }
        return f
      })

      setFolders(updatedFolders)
      setShowClearConfirm(false)
    } catch (error) {
      console.error('Failed to clear grid:', error)
      alert('Failed to clear grid')
    }
  }

  const handleTidyUp = () => {
    if (!folder || !folder.photos || folder.photos.length === 0) {
      return
    }

    // Sort photos by current position
    const sortedPhotos = [...folder.photos].sort((a, b) => a.position - b.position)

    // Reassign positions starting from 0
    const tidiedPhotos = sortedPhotos.map((photo, index) => ({
      ...photo,
      position: index
    }))

    // Update folders
    const updatedFolders = folders.map(f => {
      if (f.id === folder.id) {
        return { ...f, photos: tidiedPhotos }
      }
      return f
    })

    setFolders(updatedFolders)
  }

  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  const photoCount = folder?.photos?.length || 0

  return (
    <>
      <div className="border-t border-gray-200 bg-white/80 backdrop-blur-md px-8 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-center gap-4">
          <Button
            onClick={handleUpload}
            variant="primary"
            className="flex items-center gap-2"
            disabled={!folder}
          >
            <UploadIcon className="w-5 h-5" />
            Upload Photo
          </Button>

          <Button
            onClick={handleTidyUp}
            variant="secondary"
            className="flex items-center gap-2"
            disabled={!folder || photoCount === 0}
          >
            <GridIcon className="w-5 h-5" />
            Tidy Up
          </Button>

          <Button
            onClick={handleClearGrid}
            variant="danger"
            className="flex items-center gap-2"
            disabled={!folder || photoCount === 0}
          >
            <TrashIcon className="w-5 h-5" />
            Clear Grid
          </Button>
        </div>
      </div>

      {/* Clear grid confirmation modal */}
      {showClearConfirm && (
        <ConfirmModal
          title="Clear Grid"
          message={`Are you sure you want to delete all ${photoCount} photos in this grid? This action is irreversible.`}
          onConfirm={handleClearConfirm}
          onCancel={() => setShowClearConfirm(false)}
          confirmText="Clear Grid"
          confirmVariant="danger"
        />
      )}
    </>
  )
}

export default ActionBar
