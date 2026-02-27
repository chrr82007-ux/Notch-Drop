const { app, BrowserWindow, ipcMain, screen, shell, Tray, Menu, clipboard } = require('electron');
if (require('electron-squirrel-startup')) app.quit();
const path = require('path');
const { spawn } = require('child_process');

// IMPORTANT: Set AUMID for Windows Notifications
app.setAppUserModelId('com.windrop.app');

// --- THE "GOOGLE BYPASS" STEALTH CONFIG ---
app.commandLine.appendSwitch('disable-blink-features', 'AutomationControlled');
app.commandLine.appendSwitch('disable-features', 'UserAgentClientHint');
app.commandLine.appendSwitch('disable-site-isolation-trials');

const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL'];
const RENDERER_DIST = path.join(__dirname, '../dist');

const fs = require('fs');
const os = require('os');
const desktopDir = path.join(os.homedir(), 'OneDrive', 'Desktop');
const logPath = path.join(desktopDir, 'windrop_debug.log');

function log(message) {
    try {
        fs.appendFileSync(logPath, `${new Date().toISOString()} - ${message}\n`);
    } catch (e) { }
}

let win = null;
let tray = null;
let mediaProcess = null;
let authWin = null;

// Notch dimensions
let COLLAPSED_WIDTH = 214;
const COLLAPSED_HEIGHT = 37;
let EXPANDED_WIDTH = 550;
let currentContentHeight = 450;
const MIN_EXPANDED_HEIGHT = 380;
const SETTINGS_WIDTH = 420;
const SETTINGS_HEIGHT = 550;

let isExpanded = false;
let isSettingsOpen = false;
let closingBehavior = 'auto';
let hasSentCloseSignal = false;
let showOnAllDisplays = false;
let isAlwaysOnTop = false;

function createTray() {
    const iconPath = path.join(__dirname, '../assets/icon.png');
    tray = new Tray(iconPath);
    const contextMenu = Menu.buildFromTemplate([
        { label: 'Windrop', enabled: false },
        { type: 'separator' },
        { label: 'Show Notch', click: () => { if (win) win.show(); } },
        { label: 'Hide Notch', click: () => { if (win) win.hide(); } },
        { type: 'separator' },
        { label: 'Quit', click: () => app.quit() }
    ]);
    tray.setToolTip('Windrop for Windows');
    tray.setContextMenu(contextMenu);
    tray.on('click', () => {
        if (win) {
            if (win.isVisible()) win.hide();
            else win.show();
        }
    });
}

function createWindow() {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { x: monitorX, y: monitorY, width: monitorWidth } = primaryDisplay.bounds;
    const notchX = monitorX + Math.round((monitorWidth - COLLAPSED_WIDTH) / 2);
    win = new BrowserWindow({
        width: COLLAPSED_WIDTH,
        height: COLLAPSED_HEIGHT,
        x: notchX,
        y: monitorY,
        frame: false,
        transparent: true,
        alwaysOnTop: true,
        skipTaskbar: true,
        resizable: false,
        hasShadow: false,
        icon: path.join(__dirname, '../assets/icon.png'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            webviewTag: true,
        },
        backgroundColor: '#00000000',
    });

    if (!app.isPackaged) {
        win.loadURL(VITE_DEV_SERVER_URL || 'http://localhost:5173');
    } else {
        win.loadFile(path.join(RENDERER_DIST, 'index.html'));
    }

    win.setOpacity(0);
    win.setIgnoreMouseEvents(true, { forward: true });

    // Ensure it shows even over fullscreen apps
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

    startMediaPoller();
    startMousePoller();
    startClipboardPoller();
}

function startMediaPoller() {
    let psPath = app.isPackaged ? path.join(process.resourcesPath, 'media.ps1') : path.join(__dirname, 'media.ps1');
    if (app.isPackaged && !fs.existsSync(psPath)) psPath = path.join(__dirname.replace('app.asar', 'app.asar.unpacked'), 'media.ps1');
    if (mediaProcess) { try { mediaProcess.kill(); } catch (e) { } }
    try {
        const powershellPath = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
        mediaProcess = spawn(powershellPath, ['-ExecutionPolicy', 'Bypass', '-File', psPath], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
        mediaProcess.stdout.on('data', (data) => {
            try { if (win) win.webContents.send('media-update', JSON.parse(data.toString().trim())); } catch (e) { }
        });
    } catch (e) { }
}

let lastText = '';
let lastImage = '';

function startClipboardPoller() {
    lastText = clipboard.readText();
    lastImage = clipboard.readImage().toDataURL();

    setInterval(() => {
        const text = clipboard.readText();
        const image = clipboard.readImage();
        const imageData = image.toDataURL();

        if (text !== lastText && text.trim() !== "") {
            lastText = text;
            if (win) win.webContents.send('clipboard-update', { type: 'text', content: text });
        } else if (imageData !== lastImage && !image.isEmpty()) {
            lastImage = imageData;
            if (win) win.webContents.send('clipboard-update', { type: 'image', content: imageData });
        }
    }, 1000);
}

let mousePoller = null;
let lastVisibilityState = false;
let currentIgnoreMouseState = true;
let hideTimeout = null;
let pendingFrameUpdate = null;
let lastMouseCheck = 0;
let hoverStartTime = 0;
const MOUSE_CHECK_INTERVAL = 16;
let cachedMonitorInfo = null;
let lastDisplayCheck = 0;

function getTargetMonitorInfo() {
    const now = Date.now();
    // Cache display info for 1 second unless we need immediate tracking
    if (!cachedMonitorInfo || now - lastDisplayCheck > 1000) {
        const cursor = screen.getCursorScreenPoint();
        const activeDisplay = showOnAllDisplays
            ? screen.getDisplayNearestPoint(cursor)
            : screen.getPrimaryDisplay();

        cachedMonitorInfo = {
            x: activeDisplay.bounds.x,
            y: activeDisplay.bounds.y,
            width: activeDisplay.bounds.width,
            id: activeDisplay.id
        };
        lastDisplayCheck = now;
    }
    return cachedMonitorInfo;
}

function startMousePoller() {
    if (mousePoller) clearInterval(mousePoller);
    mousePoller = setInterval(() => {
        if (!win || win.isDestroyed()) return;
        const now = Date.now();
        if (now - lastMouseCheck < MOUSE_CHECK_INTERVAL) return;
        lastMouseCheck = now;

        const cursor = screen.getCursorScreenPoint();
        const { x: monitorX, y: monitorY, width: monitorWidth, id: monitorId } = getTargetMonitorInfo();

        const baseWidth = isExpanded ? EXPANDED_WIDTH : COLLAPSED_WIDTH;
        const currentNotchX = monitorX + Math.round((monitorWidth - baseWidth) / 2);

        const activeNotchLeft = currentNotchX;
        const activeNotchRight = currentNotchX + baseWidth + (isSettingsOpen ? SETTINGS_WIDTH : 0);
        const currentHeight = isExpanded ? currentContentHeight : COLLAPSED_HEIGHT;
        const activeNotchBottom = monitorY + Math.max(currentHeight, isSettingsOpen ? SETTINGS_HEIGHT : 0);

        // Core hitbox
        const inNotchZone = (
            cursor.x >= activeNotchLeft &&
            cursor.x <= activeNotchRight &&
            cursor.y >= monitorY &&
            cursor.y <= activeNotchBottom
        );

        const collapsedNotchX = monitorX + Math.round((monitorWidth - COLLAPSED_WIDTH) / 2);
        // Trigger zone: very top edge of the target monitor
        const inTriggerZone = (cursor.y <= monitorY + 1) && (cursor.x >= collapsedNotchX - 70 && cursor.x <= (collapsedNotchX + COLLAPSED_WIDTH + 70));

        const activeNotchBuffer = 50;
        const inExpandedZone = (cursor.x >= activeNotchLeft - activeNotchBuffer && cursor.x <= activeNotchRight + activeNotchBuffer && cursor.y >= monitorY && cursor.y <= activeNotchBottom + activeNotchBuffer);

        let shouldClose = false;
        if (closingBehavior === 'toggle' && isExpanded && !isSettingsOpen) {
            if (inTriggerZone && now - hoverStartTime > 200) shouldClose = true;
        } else {
            if (isExpanded && !isSettingsOpen && !inExpandedZone && !inTriggerZone) shouldClose = true;
        }

        if (shouldClose) {
            if (!hasSentCloseSignal) {
                if (!pendingFrameUpdate) {
                    pendingFrameUpdate = setTimeout(() => {
                        if (win && !win.isDestroyed()) { win.webContents.send('mouse-left-notch'); hasSentCloseSignal = true; }
                        pendingFrameUpdate = null;
                    }, 50);
                }
            }
        } else {
            hasSentCloseSignal = false;
            if (pendingFrameUpdate && (inExpandedZone || inTriggerZone)) { clearTimeout(pendingFrameUpdate); pendingFrameUpdate = null; }
        }

        if (inTriggerZone && !isExpanded && !isSettingsOpen && !lastVisibilityState) {
            if (hoverStartTime === 0) hoverStartTime = now;
            else if (now - hoverStartTime > 200) {
                // Before expanding, ensure we are on the correct monitor
                updateWindowFrame();
                isExpanded = true;
                updateWindowFrame();
                hoverStartTime = 0;
            }
        } else if (!inTriggerZone) hoverStartTime = 0;

        const shouldBeVisible = isExpanded || isSettingsOpen;
        if (shouldBeVisible) {
            if (!lastVisibilityState) {
                lastVisibilityState = true;
                if (hideTimeout) { clearTimeout(hideTimeout); hideTimeout = null; }
                win.setIgnoreMouseEvents(false); win.setOpacity(1); win.webContents.send('visibility-change', true);
            }
        } else if (!isExpanded && !isSettingsOpen && lastVisibilityState) {
            if (!hideTimeout) {
                hideTimeout = setTimeout(() => {
                    if (!lastVisibilityState) return;
                    lastVisibilityState = false; win.webContents.send('visibility-change', false); win.setIgnoreMouseEvents(true, { forward: true });
                    setTimeout(() => { if (!lastVisibilityState && win && !win.isDestroyed()) win.setOpacity(0); }, 300);
                    hideTimeout = null;
                }, 50);
            }
        }

        const shouldBeInteractive = isSettingsOpen || isExpanded || (inNotchZone && lastVisibilityState);
        const shouldIgnore = !shouldBeInteractive;
        if (shouldIgnore !== currentIgnoreMouseState) { currentIgnoreMouseState = shouldIgnore; win.setIgnoreMouseEvents(shouldIgnore, { forward: true }); }
    }, 100);
}

function updateWindowFrame() {
    if (!win) return;
    setTimeout(() => {
        if (!win || win.isDestroyed()) return;
        const { x: monitorX, y: monitorY, width: monitorWidth } = getTargetMonitorInfo();
        const baseWidth = isExpanded ? EXPANDED_WIDTH : COLLAPSED_WIDTH;
        const totalWidth = baseWidth + (isSettingsOpen ? SETTINGS_WIDTH : 0);
        const totalHeight = Math.max(isExpanded ? currentContentHeight : COLLAPSED_HEIGHT, isSettingsOpen ? SETTINGS_HEIGHT : 0);
        const targetX = monitorX + Math.round((monitorWidth - baseWidth) / 2);

        // Use setBounds to move/resize cleanly
        win.setBounds({ x: targetX, y: monitorY, width: totalWidth, height: totalHeight });

        // Re-assert top level if needed
        if (isAlwaysOnTop) {
            win.setAlwaysOnTop(true, 'screen-saver');
        }
    }, 16);
}

function setupIPC() {
    ipcMain.handle('set-expanded', (_, expanded) => { isExpanded = expanded; if (!expanded) isSettingsOpen = false; updateWindowFrame(); return { isExpanded, isSettingsOpen }; });
    ipcMain.handle('set-settings-open', (_, open) => { isSettingsOpen = open; updateWindowFrame(); return { isExpanded, isSettingsOpen }; });
    ipcMain.handle('update-content-height', (_, height) => { currentContentHeight = Math.max(height, MIN_EXPANDED_HEIGHT); if (isExpanded) updateWindowFrame(); });

    // Launch at Start (renamed from login)
    ipcMain.handle('set-launch-at-login', (_event, enabled) => {
        app.setLoginItemSettings({
            openAtLogin: enabled,
            path: app.getPath('exe')
        });
        console.log('Launch at start set to:', enabled);
    });

    ipcMain.handle('set-closing-behavior', (_, mode) => { closingBehavior = mode; });

    ipcMain.handle('set-topmost-level', (_, level) => {
        if (win) {
            isAlwaysOnTop = (level === 'screen-saver');
            win.setAlwaysOnTop(true, level);
            if (isAlwaysOnTop) {
                win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
            }
        }
    });

    ipcMain.handle('set-show-on-all-displays', (_, enabled) => {
        showOnAllDisplays = enabled;
        cachedMonitorInfo = null; // Clear cache to force refresh
    });

    ipcMain.handle('set-auto-hide', (_, enabled) => {
        // Not implemented but kept for API compatibility
    });

    ipcMain.handle('update-dimensions', (_, { notchWidth, expandedWidth }) => { COLLAPSED_WIDTH = notchWidth; EXPANDED_WIDTH = expandedWidth; updateWindowFrame(); });
    ipcMain.handle('get-system-info', async () => { return { cpuUsage: 0.1, memoryUsage: 0.1, batteryPercent: 100, isCharging: true }; });

    ipcMain.handle('open-in-explorer', (_, filePath) => shell.showItemInFolder(filePath));
    ipcMain.handle('open-external', async (_, url) => { await shell.openExternal(url); });

    ipcMain.handle('open-auth-window', async (_event, url) => {
        if (authWin && !authWin.isDestroyed()) { authWin.focus(); return; }
        const { BrowserWindow } = require('electron');
        authWin = new BrowserWindow({
            width: 500,
            height: 700,
            alwaysOnTop: true,
            autoHideMenuBar: true,
            webPreferences: {
                nodeIntegration: false,
                contextIsolation: true,
            }
        });
        const mobileUA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1";
        authWin.webContents.setUserAgent(mobileUA);
        await authWin.webContents.session.clearStorageData();
        authWin.webContents.on('dom-ready', () => {
            authWin.webContents.executeJavaScript("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})").catch(() => { });
        });
        authWin.loadURL(url);
        authWin.on('closed', () => { authWin = null; });
    });

    ipcMain.handle('open-app', async (_, appName) => { try { await shell.openPath(appName); } catch (e) { await shell.openExternal(appName).catch(() => { }); } });
    ipcMain.handle('select-file', async () => {
        const { dialog } = require('electron');
        const res = await dialog.showOpenDialog(win, { properties: ['openFile'] });
        return res.filePaths[0] || null;
    });
    ipcMain.handle('get-file-icon', async (_, path) => { try { return (await app.getFileIcon(path)).toDataURL(); } catch (e) { return null; } });

    ipcMain.on('media-command', (event, { command, value }) => {
        const cmdPath = path.join(os.tmpdir(), "windrop-media-cmd.json");
        try {
            fs.writeFileSync(cmdPath, JSON.stringify({ command, value }));
        } catch (e) {
            console.error("Failed to write media command:", e);
        }
    });
    ipcMain.handle('send-notification', (_, { title, body }) => {
        console.log(`[Notification] Request received: ${title} - ${body}`);
        try {
            // Method 1: Native Notification
            const { Notification } = require('electron');
            if (Notification.isSupported()) {
                console.log('[Notification] Native notifications supported, attempting show...');
                const n = new Notification({
                    title,
                    body,
                    icon: path.join(__dirname, '../assets/icon.png'),
                    silent: false
                });
                n.show();
                n.on('failed', (e) => console.error('[Notification] Failed event:', e));
            } else {
                console.warn('[Notification] Native notifications NOT supported');
            }

            // Method 2: Tray Balloon (Fallback for Windows Dev Mode)
            if (tray) {
                console.log('[Notification] Attempting Tray Balloon...');
                tray.displayBalloon({
                    title,
                    content: body,
                    icon: path.join(__dirname, '../assets/icon.png')
                });
            }
        } catch (e) {
            console.error('[Notification] Error:', e);
        }
    });

    // --- PLUGIN SYSTEM ---
    const pluginsDir = path.join(os.homedir(), 'Documents', 'Windrop', 'Plugins');

    // Ensure directory exists
    ipcMain.handle('ensure-plugins-dir', async () => {
        if (!fs.existsSync(pluginsDir)) fs.mkdirSync(pluginsDir, { recursive: true });
        return pluginsDir;
    });

    // Get installed plugins
    ipcMain.handle('get-plugins', async () => {
        if (!fs.existsSync(pluginsDir)) return [];
        const entries = fs.readdirSync(pluginsDir, { withFileTypes: true });
        const plugins = [];

        for (const entry of entries) {
            if (entry.isDirectory()) {
                const manifestPath = path.join(pluginsDir, entry.name, 'manifest.json');
                if (fs.existsSync(manifestPath)) {
                    try {
                        const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
                        plugins.push({
                            ...manifest,
                            id: manifest.id || entry.name, // Fallback ID
                            path: path.join(pluginsDir, entry.name),
                            folderName: entry.name
                        });
                    } catch (e) {
                        console.error(`Failed to parse plugin ${entry.name}:`, e);
                    }
                }
            }
        }
        return plugins;
    });

    // Install Plugin (Drag & Drop)
    ipcMain.handle('install-plugin', async (_, sourcePath) => {
        try {
            // Check for manifest in source
            const manifestPath = path.join(sourcePath, 'manifest.json');
            if (!fs.existsSync(manifestPath)) {
                return { success: false, error: 'Invalid plugin: manifest.json missing' };
            }

            const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
            const folderName = manifest.id || path.basename(sourcePath);
            const destPath = path.join(pluginsDir, folderName);

            // Copy recursively
            // Using a simple recursive copy function since fs.cpSync is Node 16.7+ (Electron should have it but just to be safe/simple)
            if (fs.existsSync(destPath)) {
                fs.rmSync(destPath, { recursive: true, force: true });
            }

            // fs.cpSync comes with Electron's Node version usually
            fs.cpSync(sourcePath, destPath, { recursive: true });

            return { success: true };
        } catch (e) {
            console.error('Install plugin error:', e);
            return { success: false, error: e.message };
        }
    });

    // Delete Plugin
    ipcMain.handle('delete-plugin', async (_, folderName) => {
        try {
            // Security check: ensure no traversal
            const safeName = path.basename(folderName);
            const targetPath = path.join(pluginsDir, safeName);

            if (!targetPath.startsWith(pluginsDir)) {
                return { success: false, error: 'Invalid path' };
            }

            if (fs.existsSync(targetPath)) {
                fs.rmSync(targetPath, { recursive: true, force: true });
                return { success: true };
            }
            return { success: false, error: 'Plugin not found' };
        } catch (e) {
            console.error('Delete plugin error:', e);
            return { success: false, error: e.message };
        }
    });

    // Open Plugin Settings
    ipcMain.handle('open-plugin-settings', async (_, { settingsPath, pluginName }) => {
        const settingsWin = new BrowserWindow({
            width: 400,
            height: 600,
            autoHideMenuBar: true,
            title: `${pluginName} Settings`,
            webPreferences: {
                nodeIntegration: false,
                contextIsolation: true,
                preload: path.join(__dirname, 'preload.js') // Reuse preload for now, or make a specific one
            }
        });
        // Determine if it's a file path or URL. It's likely a file path from the plugin folder.
        // If it's relative, we need the full path. The frontend should typically pass the full path or we resolve it here.
        // Let's assume frontend sends full file path.
        settingsWin.loadURL(`file://${settingsPath}`);
    });
}

app.whenReady().then(() => { setupIPC(); createTray(); createWindow(); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
