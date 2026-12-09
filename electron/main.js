const { app, BrowserWindow } = require('electron');
const { autoUpdater } = require('electron-updater');
const path = require('path');
function createWindow() {
  const win = new BrowserWindow({ width: 1280, height: 800, title: 'Ganesh Office', icon: path.join(__dirname, '../build/icon.png') });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, '../dist/index.html'));
}
app.whenReady().then(() => {
  createWindow();
  if (app.isPackaged) autoUpdater.checkForUpdatesAndNotify(); // silent download + install on quit
});
app.on('window-all-closed', () => app.quit());
