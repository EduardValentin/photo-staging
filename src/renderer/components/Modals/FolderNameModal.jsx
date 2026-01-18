import React, { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Button from '../shared/Button'

const FolderNameModal = ({ title, onConfirm, onCancel, existingNames = [], initialValue = '' }) => {
  const [name, setName] = useState(initialValue)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    // Force window focus first (important for macOS)
    if (window.electronAPI && window.electronAPI.focusWindow) {
      window.electronAPI.focusWindow()
    }

    // Focus the input after a small delay to ensure modal is rendered
    const timeoutId = setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus()
        inputRef.current.select()
      }
    }, 100)

    // Prevent any parent handlers from interfering with keyboard input
    const handleKeyboardEvent = (e) => {
      e.stopPropagation()
    }

    // Add keyboard event listeners to ensure input works
    if (inputRef.current) {
      inputRef.current.addEventListener('keydown', handleKeyboardEvent, true)
      inputRef.current.addEventListener('keypress', handleKeyboardEvent, true)
      inputRef.current.addEventListener('keyup', handleKeyboardEvent, true)
    }

    return () => {
      clearTimeout(timeoutId)
      if (inputRef.current) {
        inputRef.current.removeEventListener('keydown', handleKeyboardEvent, true)
        inputRef.current.removeEventListener('keypress', handleKeyboardEvent, true)
        inputRef.current.removeEventListener('keyup', handleKeyboardEvent, true)
      }
    }
  }, [])

  const handleConfirm = () => {
    const trimmedName = name.trim()

    if (!trimmedName) {
      setError('Folder name cannot be empty')
      return
    }

    if (existingNames.includes(trimmedName)) {
      setError('A folder with this name already exists')
      return
    }

    onConfirm(trimmedName)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleConfirm()
    } else if (e.key === 'Escape') {
      onCancel()
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancel()
        }
      }}
    >
      <div
        className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full mx-4 animate-slide-in"
        onClick={(e) => e.stopPropagation()}
        onDragStart={(e) => e.preventDefault()}
        onDrag={(e) => e.preventDefault()}
        onDragOver={(e) => e.preventDefault()}
        draggable={false}
      >
        <h3 className="text-xl font-semibold text-gray-900 mb-4">{title}</h3>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Folder Name
          </label>
          <input
            ref={inputRef}
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setError('')
            }}
            onKeyDown={handleKeyDown}
            onInput={(e) => {
              setName(e.target.value)
              setError('')
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Enter folder name"
            autoComplete="off"
            spellCheck="false"
            tabIndex={0}
          />
          {error && (
            <p className="mt-2 text-sm text-red-600">{error}</p>
          )}
        </div>

        <div className="flex gap-3 justify-end">
          <Button onClick={onCancel} variant="secondary">
            Cancel
          </Button>
          <Button onClick={handleConfirm} variant="primary">
            Create
          </Button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default FolderNameModal
