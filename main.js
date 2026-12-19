const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

// Switches that make Chromium start under Wine-based launchers (GameHub, Winlator) and on odd GPUs.
app.commandLine.appendSwitch('no-sandbox');
app.commandLine.appendSwitch('disable-gpu-sandbox');
app.commandLine.appendSwitch('in-process-gpu');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
// Launch options: --software (CPU rendering, slow but works anywhere), --low / --med / --high (starting detail), --fullscreen
const args = process.argv.slice(1);
if (args.includes('--software')) {
  app.commandLine.appendSwitch('use-angle', 'swiftshader');
  app.commandLine.appendSwitch('enable-unsafe-swiftshader');
}
const quality = args.includes('--low') ? 'low' : args.includes('--high') ? 'high' : 'med';

function createWindow() {
  Menu.setApplicationMenu(null);
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    backgroundColor: '#120d09',
    fullscreen: args.includes('--fullscreen'),
    autoHideMenuBar: true,
    title: 'Dust Ridge',
    webPreferences: { contextIsolation: true, nodeIntegration: false, backgroundThrottling: false }
  });
  win.loadFile(path.join(__dirname, 'index.html'), { query: { q: quality } });
  // F11 toggles fullscreen, Ctrl+Q quits
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
    if (input.control && input.key.toLowerCase() === 'q') app.quit();
  });
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
