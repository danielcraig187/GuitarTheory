// Guitar Theory Trainer — standalone desktop window (Electron).
// Runs the same index.html with its own audio engine, microphone access granted,
// and its own saved progress (independent of Chrome).
const { app, BrowserWindow, session, shell } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.setName('Guitar Theory Trainer');

function createWindow() {
  const win = new BrowserWindow({
    width: 1800, height: 1100, title: 'Guitar Theory Trainer',
    autoHideMenuBar: true, backgroundColor: '#ffffff', show: false,
    webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false },
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.loadFile(path.join(__dirname, 'index.html'));
  // "Original lesson" and other web links open in your normal browser
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (/^https?:/.test(url)) { e.preventDefault(); shell.openExternal(url); } });
}

app.whenReady().then(() => {
  const allowed = ['media', 'microphone', 'audioCapture', 'fileSystem', 'clipboard-sanitized-write'];
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(allowed.includes(perm)));
  session.defaultSession.setPermissionCheckHandler((wc, perm) => allowed.includes(perm));
  createWindow();
});
app.on('window-all-closed', () => app.quit());
