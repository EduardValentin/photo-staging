import React, { useCallback } from 'react'
import { DndProvider, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import GridSquare from './GridSquare'
import { GRID_SIZE, DRAG_TYPES } from '../../utils/constants'

const GridContent = ({ folder, folders, setFolders }) => {
  const handleFileDrop = useCallback(async (files) => {
    if (!folder) return

    // Find first empty slot
    const photos = folder.photos || []
    const usedPositions = photos.map(p => p.position)
    const firstEmptyPosition = Array.from({ length: GRID_SIZE }, (_, i) => i)
      .find(pos => !usedPositions.includes(pos))

    if (firstEmptyPosition === undefined) {
      alert('Grid is full! Remove some photos first.')
      return
    }

    // Process the first file only
    const file = files[0]
    if (!file.type.startsWith('image/')) {
      alert('Please drop an image file')
      return
    }

    await uploadPhoto(file.path, firstEmptyPosition)
  }, [folder, folders])

  const uploadPhoto = async (filePath, position) => {
    if (!folder) return

    try {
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
          position,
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

  const [{ isOver }, drop] = useDrop(() => ({
    accept: [DRAG_TYPES.FILE],
    drop: (item) => {
      if (item.files) {
        handleFileDrop(item.files)
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver()
    })
  }), [folder, folders])

  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  if (!folder) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center text-gray-500">
          <p className="text-lg mb-2">No folder selected</p>
          <p className="text-sm">Create a folder to get started</p>
        </div>
      </div>
    )
  }

  const photos = folder.photos || []

  return (
    <div
      ref={drop}
      className={`w-full h-full flex items-center justify-center transition-colors ${
        isOver ? 'bg-primary-50' : ''
      }`}
    >
      <div className="grid grid-cols-3 gap-6 max-w-5xl mx-auto">
        {Array.from({ length: GRID_SIZE }, (_, index) => {
          const photo = photos.find(p => p.position === index)
          return (
            <GridSquare
              key={index}
              position={index}
              photo={photo}
              folder={folder}
              folders={folders}
              setFolders={setFolders}
              onUpload={uploadPhoto}
            />
          )
        })}
      </div>
    </div>
  )
}

const Grid = (props) => {
  return (
    <DndProvider backend={HTML5Backend} options={{ enableUserSelectHack: false }}>
      <GridContent {...props} />
    </DndProvider>
  )
}

export default Grid
