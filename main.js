const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, screen, globalShortcut } = require('electron');
const path = require('path');

let mainWindow = null;
let tray = null;
let privacyOverlayWindow = null;
let isPrivacyActive = false;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 420,
    height: 680,
    minWidth: 380,
    minHeight: 600,
    backgroundColor: '#07070f',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, '../assets/icon.png'),
    show: false,
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createPrivacyOverlay() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  privacyOverlayWindow = new BrowserWindow({
    width,
    height,
    x: 0,
    y: 0,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    focusable: false,
    hasShadow: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  privacyOverlayWindow.loadFile(path.join(__dirname, '../renderer/overlay.html'));
  privacyOverlayWindow.setIgnoreMouseEvents(true);

  if (process.platform === 'darwin') {
    privacyOverlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  }
}

function togglePrivacyMode(enabled) {
  isPrivacyActive = enabled;

  if (enabled) {
    if (!privacyOverlayWindow) createPrivacyOverlay();
    privacyOverlayWindow.showInactive();
  } else {
    if (privacyOverlayWindow) {
      privacyOverlayWindow.hide();
    }
  }

  updateTrayMenu();
  if (mainWindow) mainWindow.webContents.send('privacy-state-changed', enabled);
}

function createTray() {
  const iconPath = path.join(__dirname, '../assets/tray-icon.png');
  let trayIcon;
  try {
    trayIcon = nativeImage.createFromPath(iconPath);
    if (trayIcon.isEmpty()) throw new Error('empty');
    trayIcon = trayIcon.resize({ width: 16, height: 16 });
  } catch {
    // Fallback: create a simple 16x16 placeholder icon
    trayIcon = nativeImage.createFromDataURL(
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABmJLR0QA/wD/AP+gvaeTAAAAIklEQVQ4jWNgYGD4z8BQDwAAAP//AwBY3AGQAAAABmJLR0QA/wD/AP+gvaeTAAAAIElEQVQ4jWNgYGD4z8DQAAAAb/8CAAMAAAD//wMAWN0BkAAAAA=='
    );
  }

  tray = new Tray(trayIcon);
  tray.setToolTip('Privacy Display');
  updateTrayMenu();
}

function updateTrayMenu() {
  const contextMenu = Menu.buildFromTemplate([
    {
      label: isPrivacyActive ? '🔵 Privacy Mode: ON' : '⚪ Privacy Mode: OFF',
      enabled: false,
    },
    { type: 'separator' },
    {
      label: isPrivacyActive ? 'Deactivate Privacy Mode' : 'Activate Privacy Mode',
      accelerator: 'CmdOrCtrl+Shift+P',
      click: () => togglePrivacyMode(!isPrivacyActive),
    },
    { type: 'separator' },
    {
      label: 'Open Privacy Display',
      click: () => {
        if (!mainWindow) createMainWindow();
        else mainWindow.show();
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      accelerator: 'CmdOrCtrl+Q',
      click: () => app.quit(),
    },
  ]);
  tray.setContextMenu(contextMenu);
}

app.whenReady().then(() => {
  createMainWindow();
  createTray();

  // Global shortcut: Cmd+Shift+P
  globalShortcut.register('CommandOrControl+Shift+P', () => {
    togglePrivacyMode(!isPrivacyActive);
  });

  app.on('activate', () => {
    if (!mainWindow) createMainWindow();
    else mainWindow.show();
  });
});

app.on('window-all-closed', () => {
  // Keep app running in tray on macOS
  if (process.platform !== 'darwin') app.quit();
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

// IPC Handlers
ipcMain.handle('toggle-privacy', (_, enabled) => {
  togglePrivacyMode(enabled);
  return isPrivacyActive;
});

ipcMain.handle('get-privacy-state', () => isPrivacyActive);

ipcMain.handle('set-overlay-intensity', (_, value) => {
  if (privacyOverlayWindow) {
    privacyOverlayWindow.webContents.send('update-intensity', value);
  }
});

ipcMain.handle('set-overlay-angle', (_, value) => {
  if (privacyOverlayWindow) {
    privacyOverlayWindow.webContents.send('update-angle', value);
  }
});
