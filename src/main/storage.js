const { app } = require('electron')
const fs = require('fs').promises
const path = require('path')
const Store = require('electron-store')

let store = null

// Initialize the storage
function initStorage() {
  store = new Store({
    defaults: {
      folders: [],
      activeFolder: null,
      sidebarCollapsed: false,
      hasSeenWelcome: false
    }
  })

  // Ensure photos directory exists
  const photosDir = path.join(app.getPath('userData'), 'photos')
  fs.mkdir(photosDir, { recursive: true }).catch(console.error)
}

// Save application data
async function saveData(data) {
  if (!store) throw new Error('Storage not initialized')

  store.set('folders', data.folders || [])
  store.set('activeFolder', data.activeFolder)
  store.set('sidebarCollapsed', data.sidebarCollapsed || false)
  store.set('hasSeenWelcome', data.hasSeenWelcome || false)

  return true
}

// Load application data
async function loadData() {
  if (!store) throw new Error('Storage not initialized')

  return {
    folders: store.get('folders', []),
    activeFolder: store.get('activeFolder', null),
    sidebarCollapsed: store.get('sidebarCollapsed', false),
    hasSeenWelcome: store.get('hasSeenWelcome', false)
  }
}

// Save a photo file to the app data directory
async function savePhoto(sourcePath, photoId) {
  const photosDir = path.join(app.getPath('userData'), 'photos')

  // Ensure photos directory exists
  await fs.mkdir(photosDir, { recursive: true })

  // Get file extension
  const ext = path.extname(sourcePath)
  const fileName = `${photoId}${ext}`
  const destPath = path.join(photosDir, fileName)

  // Copy file
  await fs.copyFile(sourcePath, destPath)

  return fileName
}

// Delete a photo file
async function deletePhoto(fileName) {
  const photosDir = path.join(app.getPath('userData'), 'photos')
  const filePath = path.join(photosDir, fileName)

  try {
    await fs.unlink(filePath)
    return true
  } catch (error) {
    // File might not exist, that's okay
    console.warn(`Failed to delete photo ${fileName}:`, error.message)
    return false
  }
}

// Delete multiple photo files
async function clearAllPhotos(fileNames) {
  const promises = fileNames.map(fileName => deletePhoto(fileName))
  await Promise.all(promises)
  return true
}

module.exports = {
  initStorage,
  saveData,
  loadData,
  savePhoto,
  deletePhoto,
  clearAllPhotos
}
