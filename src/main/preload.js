const { contextBridge, ipcRenderer } = require('electron')

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Storage operations
  saveData: (data) => ipcRenderer.invoke('storage:save', data),
  loadData: () => ipcRenderer.invoke('storage:load'),

  // Photo operations
  savePhoto: (photoData) => ipcRenderer.invoke('photo:save', photoData),
  deletePhoto: (fileName) => ipcRenderer.invoke('photo:delete', fileName),
  clearPhotos: (fileNames) => ipcRenderer.invoke('photo:clear', fileNames),
  getPhotoPath: (fileName) => ipcRenderer.invoke('photo:get-path', fileName),

  // Dialog operations
  openFileDialog: () => ipcRenderer.invoke('dialog:open-file'),

  // Window operations
  focusWindow: () => ipcRenderer.invoke('window:focus')
})
