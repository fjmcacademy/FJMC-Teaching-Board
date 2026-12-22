const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('fjmcDesktop', {
  toggleFullscreen: () => ipcRenderer.invoke('fjmc:toggle-fullscreen'),
  isFullscreen: () => ipcRenderer.invoke('fjmc:is-fullscreen'),
  onFullscreenChanged: (callback) => ipcRenderer.on('fjmc:fullscreen-changed', (_event, value) => callback(value))
});
