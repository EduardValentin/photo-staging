import React, { useState, useRef } from 'react'
import { useDrag, useDrop } from 'react-dnd'
import PhotoOverlay from './PhotoOverlay'
import { PlusIcon } from '../shared/Icon'
import { DRAG_TYPES } from '../../utils/constants'

const GridSquare = ({ position, photo, folder, folders, setFolders, onUpload }) => {
  const [isHovering, setIsHovering] = useState(false)
  const [photoUrl, setPhotoUrl] = useState(null)
  const ref = useRef(null)

  // Load photo URL when photo exists
  React.useEffect(() => {
    if (photo) {
      loadPhotoUrl()
    } else {
      setPhotoUrl(null)
    }
  }, [photo])

  const loadPhotoUrl = async () => {
    if (!photo) return

    try {
      const result = await window.electronAPI.getPhotoPath(photo.fileName)
      if (result.success) {
        setPhotoUrl(`file://${result.path}`)
      }
    } catch (error) {
      console.error('Failed to load photo:', error)
    }
  }

  const handleClick = async () => {
    if (photo) return // Don't open dialog if square has photo

    const result = await window.electronAPI.openFileDialog()
    if (result.success && !result.canceled) {
      await onUpload(result.filePath, position)
    }
  }

  const handlePhotoMove = (draggedPhoto, draggedPosition) => {
    if (!folder) return

    const updatedFolders = folders.map(f => {
      if (f.id === folder.id) {
        const updatedPhotos = f.photos.map(p => {
          if (p.id === draggedPhoto.id) {
            return { ...p, position }
          }
          return p
        })
        return { ...f, photos: updatedPhotos }
      }
      return f
    })

    setFolders(updatedFolders)
  }

  const handlePhotoSwap = (draggedPhoto, draggedPosition) => {
    if (!folder || !photo) return

    const updatedFolders = folders.map(f => {
      if (f.id === folder.id) {
        const updatedPhotos = f.photos.map(p => {
          if (p.id === draggedPhoto.id) {
            return { ...p, position }
          }
          if (p.id === photo.id) {
            return { ...p, position: draggedPosition }
          }
          return p
        })
        return { ...f, photos: updatedPhotos }
      }
      return f
    })

    setFolders(updatedFolders)
  }

  const [{ isDragging }, drag] = useDrag(() => ({
    type: DRAG_TYPES.PHOTO,
    item: () => photo ? { photo, position } : null,
    canDrag: () => !!photo,
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  }), [photo, position])

  const [{ isOver }, drop] = useDrop(() => ({
    accept: DRAG_TYPES.PHOTO,
    drop: (item) => {
      if (item.photo.id === photo?.id) return // Same square

      if (photo) {
        // Swap positions
        handlePhotoSwap(item.photo, item.position)
      } else {
        // Move to empty square
        handlePhotoMove(item.photo, item.position)
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver()
    })
  }), [photo, position, folder, folders])

  drag(drop(ref))

  const squareSize = 'w-64 h-64' // Fixed size for each square

  if (!photo) {
    // Empty square
    return (
      <div
        ref={ref}
        className={`${squareSize} border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-all ${
          isOver ? 'border-primary-500 bg-primary-100' : ''
        }`}
        onClick={handleClick}
      >
        <PlusIcon className="w-12 h-12 text-gray-400 mb-2" />
        <span className="text-gray-500 font-medium">Add</span>
      </div>
    )
  }

  // Photo square
  return (
    <div
      ref={ref}
      className={`${squareSize} relative rounded-lg overflow-hidden cursor-move ${
        isDragging ? 'opacity-50' : ''
      } ${isOver ? 'ring-4 ring-primary-400' : ''}`}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Photo */}
      {photoUrl && (
        <img
          src={photoUrl}
          alt={photo.originalName}
          className="w-full h-full object-cover"
        />
      )}

      {/* Eliminated overlay (persistent) */}
      {photo.eliminated && !isHovering && (
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
          <div className="w-24 h-24 text-white">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        </div>
      )}

      {/* Interactive overlay on hover */}
      {isHovering && (
        <PhotoOverlay
          photo={photo}
          folder={folder}
          folders={folders}
          setFolders={setFolders}
        />
      )}
    </div>
  )
}

export default GridSquare
