const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const fs = require('fs')
const { initStorage, saveData, loadData, savePhoto, deletePhoto, clearAllPhotos } = require('./storage')

let mainWindow = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    titleBarStyle: 'default',
    backgroundColor: '#ffffff',
    acceptFirstMouse: true,  // macOS: allow clicking through to capture focus
    alwaysOnTop: false
  })

  // Load the app
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)

    // Open DevTools after a delay to prevent focus issues
    // See: https://github.com/electron/electron/issues/9936
    mainWindow.webContents.on('did-finish-load', () => {
      setTimeout(() => {
        mainWindow.webContents.openDevTools()

        // Force focus back to main window after DevTools opens
        setTimeout(() => {
          mainWindow.focus()
          mainWindow.webContents.focus()
        }, 300)
      }, 500)
    })
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  // Ensure window is focused after loading (important for macOS)
  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
    mainWindow.focus()
    app.focus({ steal: true })  // Force focus on macOS
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// Initialize storage
initStorage()

// App event handlers
app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

// IPC Handlers
ipcMain.handle('storage:save', async (event, data) => {
  try {
    await saveData(data)
    return { success: true }
  } catch (error) {
    console.error('Failed to save data:', error)
    return { success: false, error: error.message }
  }
})

ipcMain.handle('storage:load', async () => {
  try {
    const data = await loadData()
    return { success: true, data }
  } catch (error) {
    console.error('Failed to load data:', error)
    return { success: false, error: error.message }
  }
})

ipcMain.handle('photo:save', async (event, photoData) => {
  try {
    const result = await savePhoto(photoData.filePath, photoData.photoId)
    return { success: true, savedPath: result }
  } catch (error) {
    console.error('Failed to save photo:', error)
    return { success: false, error: error.message }
  }
})

ipcMain.handle('photo:delete', async (event, fileName) => {
  try {
    await deletePhoto(fileName)
    return { success: true }
  } catch (error) {
    console.error('Failed to delete photo:', error)
    return { success: false, error: error.message }
  }
})

ipcMain.handle('photo:clear', async (event, fileNames) => {
  try {
    await clearAllPhotos(fileNames)
    return { success: true }
  } catch (error) {
    console.error('Failed to clear photos:', error)
    return { success: false, error: error.message }
  }
})

ipcMain.handle('photo:get-path', async (event, fileName) => {
  try {
    const photoPath = path.join(app.getPath('userData'), 'photos', fileName)

    // Read file as base64 to bypass Electron security restrictions
    const fileData = fs.readFileSync(photoPath)
    const base64Data = fileData.toString('base64')

    // Determine mime type from extension
    const ext = path.extname(fileName).toLowerCase()
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp'
    }
    const mimeType = mimeTypes[ext] || 'image/png'

    // Return as data URL
    const dataUrl = `data:${mimeType};base64,${base64Data}`
    return { success: true, dataUrl }
  } catch (error) {
    console.error('Failed to read photo:', error)
    return { success: false, error: error.message }
  }
})

ipcMain.handle('dialog:open-file', async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
      filters: [
        { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp'] }
      ]
    })

    if (result.canceled) {
      return { success: false, canceled: true }
    }

    return { success: true, filePath: result.filePaths[0] }
  } catch (error) {
    console.error('Failed to open file dialog:', error)
    return { success: false, error: error.message }
  }
})

// Force window focus (for modal input fields on macOS)
ipcMain.handle('window:focus', () => {
  if (mainWindow) {
    mainWindow.focus()
    app.focus({ steal: true })
  }
  return { success: true }
})
