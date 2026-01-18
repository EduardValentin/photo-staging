import React from 'react'
import { createPortal } from 'react-dom'
import Button from '../shared/Button'

const WelcomeModal = ({ onClose }) => {
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 animate-fade-in">
      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-lg w-full mx-4 animate-slide-in">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Welcome to Photo Staging
        </h2>

        <div className="space-y-4 text-gray-600 mb-6">
          <p>
            Organize your photos in a 3x4 grid with powerful features:
          </p>

          <ul className="list-disc list-inside space-y-2 ml-2">
            <li>Create folders to organize different sets of photos</li>
            <li>Drag and drop photos to upload or rearrange them</li>
            <li>Mark photos as "Eliminated" to keep track of selections</li>
            <li>Delete photos permanently when you're done</li>
            <li>All your data is saved locally on your computer</li>
          </ul>

          <p className="font-medium text-primary-700">
            To get started, create your first folder using the sidebar on the right.
          </p>
        </div>

        <div className="flex justify-end">
          <Button onClick={onClose} variant="primary" className="px-6">
            Get Started
          </Button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default WelcomeModal
