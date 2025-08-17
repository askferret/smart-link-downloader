cat > src/preload.js << 'EOF'
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectDownloadFolder: () => ipcRenderer.invoke('select-download-folder'),
  extractLinks: (text) => ipcRenderer.invoke('extract-links', text),
  downloadFiles: (links, downloadPath) => ipcRenderer.invoke('download-files', links, downloadPath),
  
  // Progress listeners
  onDownloadProgress: (callback) => {
    ipcRenderer.on('download-progress', (event, data) => callback(data));
  },
  onFileProgress: (callback) => {
    ipcRenderer.on('file-progress', (event, data) => callback(data));
  },
  
  // Remove listeners
  removeAllListeners: (channel) => {
    ipcRenderer.removeAllListeners(channel);
  }
});
EOF