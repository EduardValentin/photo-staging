import React, { useState, useEffect } from 'react'
import Grid from './components/Grid/Grid'
import Sidebar from './components/Sidebar/Sidebar'
import ActionBar from './components/ActionBar/ActionBar'
import WelcomeModal from './components/Modals/WelcomeModal'

function App() {
  const [folders, setFolders] = useState([])
  const [activeFolder, setActiveFolder] = useState(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [hasSeenWelcome, setHasSeenWelcome] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Load data on mount
  useEffect(() => {
    loadAppData()
  }, [])

  // Save data whenever it changes (debounced)
  useEffect(() => {
    if (!isLoading) {
      const timeoutId = setTimeout(() => {
        saveAppData()
      }, 500)
      return () => clearTimeout(timeoutId)
    }
  }, [folders, activeFolder, sidebarCollapsed, hasSeenWelcome, isLoading])

  const loadAppData = async () => {
    try {
      const result = await window.electronAPI.loadData()
      if (result.success) {
        const { data } = result
        setFolders(data.folders || [])
        setActiveFolder(data.activeFolder)
        setSidebarCollapsed(data.sidebarCollapsed || false)
        setHasSeenWelcome(data.hasSeenWelcome || false)
      }
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const saveAppData = async () => {
    try {
      await window.electronAPI.saveData({
        folders,
        activeFolder,
        sidebarCollapsed,
        hasSeenWelcome
      })
    } catch (error) {
      console.error('Failed to save data:', error)
    }
  }

  const getCurrentFolder = () => {
    return folders.find(f => f.id === activeFolder)
  }

  const handleWelcomeComplete = () => {
    setHasSeenWelcome(true)
  }

  if (isLoading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <>
      <div className="flex h-screen bg-gray-50 overflow-hidden">
        {/* Main content area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Grid area */}
          <div className="flex-1 overflow-auto p-8">
            <Grid
              folder={getCurrentFolder()}
              folders={folders}
              setFolders={setFolders}
            />
          </div>

          {/* Action bar */}
          <ActionBar
            folder={getCurrentFolder()}
            folders={folders}
            setFolders={setFolders}
          />
        </div>

        {/* Sidebar */}
        <Sidebar
          folders={folders}
          setFolders={setFolders}
          activeFolder={activeFolder}
          setActiveFolder={setActiveFolder}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
        />
      </div>

      {/* Welcome modal - outside DndProvider */}
      {!hasSeenWelcome && (
        <WelcomeModal onClose={handleWelcomeComplete} />
      )}
    </>
  )
}

export default App
