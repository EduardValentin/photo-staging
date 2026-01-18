import React, { createContext, useContext, useState } from 'react'

const ModalContext = createContext()

export const useModal = () => {
  const context = useContext(ModalContext)
  if (!context) {
    throw new Error('useModal must be used within a ModalProvider')
  }
  return context
}

export const ModalProvider = ({ children }) => {
  const [modals, setModals] = useState([])

  const openModal = (component) => {
    const id = Date.now()
    setModals(prev => [...prev, { id, component }])
    return id
  }

  const closeModal = (id) => {
    setModals(prev => prev.filter(modal => modal.id !== id))
  }

  const closeAllModals = () => {
    setModals([])
  }

  return (
    <ModalContext.Provider value={{ openModal, closeModal, closeAllModals }}>
      {children}
      {/* Render modals outside any DnD context */}
      {modals.map(modal => (
        <React.Fragment key={modal.id}>
          {modal.component}
        </React.Fragment>
      ))}
    </ModalContext.Provider>
  )
}
