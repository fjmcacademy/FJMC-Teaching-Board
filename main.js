
const {
  app,
  BrowserWindow,
  session,
  shell,
  ipcMain,
  dialog
} = require('electron');

const path = require('path');

const { autoUpdater } = require('electron-updater');

let mainWindow = null;

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#0d0e11',
    autoHideMenuBar: true,

    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow = win;

  win.loadFile(path.join(__dirname, 'board', 'index.html'));

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) e.preventDefault();
  });

  win.on('enter-full-screen', () => {
    win.webContents.send('fjmc:fullscreen-changed', true);
  });

  win.on('leave-full-screen', () => {
    win.webContents.send('fjmc:fullscreen-changed', false);
  });

  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null;
  });
}

ipcMain.handle('fjmc:toggle-fullscreen', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win) return false;

  win.setFullScreen(!win.isFullScreen());

  return win.isFullScreen();
});

ipcMain.handle('fjmc:is-fullscreen', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  return !!win && win.isFullScreen();
});

// GitHub Auto Update
function setupAutoUpdater() {
  if (!app.isPackaged) return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('checking-for-update', () => {
    console.log('Checking for FJMC updates...');
  });

  autoUpdater.on('update-available', (info) => {
    console.log('Update available:', info.version);
  });

  autoUpdater.on('update-not-available', () => {
    console.log('FJMC is up to date.');
  });

  autoUpdater.on('download-progress', (progress) => {
    console.log(
      `Downloading update: ${Math.round(progress.percent)}%`
    );
  });

  autoUpdater.on('update-downloaded', async (info) => {
    if (!mainWindow || mainWindow.isDestroyed()) return;

    const result = await dialog.showMessageBox(mainWindow, {
      type: 'info',
      title: 'FJMC Teaching Board Update',
      message: `New version ${info.version} is ready.`,
      detail: 'Restart the application to install the update.',
      buttons: ['Restart Now', 'Later'],
      defaultId: 0,
      cancelId: 1
    });

    if (result.response === 0) {
      autoUpdater.quitAndInstall();
    }
  });

  autoUpdater.on('error', (error) => {
    console.error('Auto Update Error:', error.message);
  });

  setTimeout(() => {
    autoUpdater.checkForUpdates().catch((error) => {
      console.error('Update check failed:', error.message);
    });
  }, 10000);
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler(
    (webContents, permission, callback) => {
      callback([
        'media',
        'camera',
        'microphone',
        'audioCapture',
        'videoCapture'
      ].includes(permission));
    }
  );

  session.defaultSession.setPermissionCheckHandler(
    (_wc, permission) =>
      [
        'media',
        'camera',
        'microphone',
        'audioCapture',
        'videoCapture'
      ].includes(permission)
  );

  createWindow();

  setupAutoUpdater();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
