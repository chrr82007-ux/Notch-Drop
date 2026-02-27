// Use CommonJS require for Electron modules (required by vite-plugin-electron)
const { app, BrowserWindow, ipcMain, screen, shell, Notification } = require('electron')
const path = require('path')

const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
const RENDERER_DIST = path.join(__dirname, '../dist')

let win: any = null

// Notch dimensions
const COLLAPSED_WIDTH = 214
const COLLAPSED_HEIGHT = 37
const EXPANDED_WIDTH = 408
let currentContentHeight = 340
const SETTINGS_WIDTH = 420
const SETTINGS_HEIGHT = 550

let isExpanded = false
let isSettingsOpen = false

function createWindow() {
    const primaryDisplay = screen.getPrimaryDisplay()
    const { width: screenWidth } = primaryDisplay.workAreaSize

    // Calculate notch position - centered at top of screen
    const notchX = Math.round((screenWidth - COLLAPSED_WIDTH) / 2)
    const notchY = 0

    win = new BrowserWindow({
        width: COLLAPSED_WIDTH,
        height: COLLAPSED_HEIGHT,
        x: notchX,
        y: notchY,
        frame: false,
        transparent: true,
        alwaysOnTop: true,
        skipTaskbar: true,
        resizable: false,
        hasShadow: false,
        webPreferences: {
            preload: path.join(__dirname, 'preload.mjs'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    })

    // Make clickthrough work for transparent areas
    win.setIgnoreMouseEvents(false)

    if (VITE_DEV_SERVER_URL) {
        win.loadURL(VITE_DEV_SERVER_URL)
    } else {
        win.loadFile(path.join(RENDERER_DIST, 'index.html'))
    }
}

function updateWindowFrame() {
    if (!win) return

    const primaryDisplay = screen.getPrimaryDisplay()
    const { width: screenWidth } = primaryDisplay.workAreaSize

    // Calculate base dimensions (Notch part)
    const baseWidth = isExpanded ? EXPANDED_WIDTH : COLLAPSED_WIDTH
    const baseHeight = isExpanded ? currentContentHeight : COLLAPSED_HEIGHT

    // Calculate total dimensions
    const totalWidth = baseWidth + (isSettingsOpen ? SETTINGS_WIDTH : 0)
    const totalHeight = Math.max(baseHeight, isSettingsOpen ? SETTINGS_HEIGHT : 0)

    // X position is always calculated to center the Notch part
    const targetX = Math.round((screenWidth - baseWidth) / 2)
    const targetY = 0

    win.setBounds({
        x: targetX,
        y: targetY,
        width: totalWidth,
        height: totalHeight,
    })
}

// Setup IPC handlers
function setupIPC() {
    ipcMain.handle('set-expanded', (_event: any, expanded: boolean) => {
        isExpanded = expanded
        if (!expanded) {
            isSettingsOpen = false
        }
        updateWindowFrame()
        return { isExpanded, isSettingsOpen }
    })

    ipcMain.handle('set-settings-open', (_event: any, open: boolean) => {
        isSettingsOpen = open
        updateWindowFrame()
        return { isExpanded, isSettingsOpen }
    })

    ipcMain.handle('update-content-height', (_event: any, height: number) => {
        const newHeight = Math.max(height, COLLAPSED_HEIGHT)
        if (Math.abs(currentContentHeight - newHeight) > 1) {
            currentContentHeight = newHeight
            if (isExpanded) {
                updateWindowFrame()
            }
        }
    })

    ipcMain.handle('get-system-info', async () => {
        try {
            const si = require('systeminformation')
            const [cpu, mem, battery] = await Promise.all([
                si.currentLoad(),
                si.mem(),
                si.battery()
            ])
            return {
                cpuUsage: cpu.currentLoad / 100,
                memoryUsage: mem.active / mem.total,
                batteryPercent: battery.percent,
                isCharging: battery.isCharging
            }
        } catch (e) {
            return {
                cpuUsage: 0.15,
                memoryUsage: 0.45,
                batteryPercent: 100,
                isCharging: false
            }
        }
    })

    ipcMain.handle('open-in-explorer', (_event: any, filePath: string) => {
        shell.showItemInFolder(filePath)
    })

    ipcMain.handle('open-external', async (_event: any, url: string) => {
        await shell.openExternal(url)
    })

    ipcMain.handle('open-auth-window', async (_event: any, url: string) => {
        const { BrowserWindow } = require('electron')
        const authWin = new BrowserWindow({
            width: 600,
            height: 700,
            alwaysOnTop: true,
            autoHideMenuBar: true,
            webPreferences: {
                nodeIntegration: false,
                contextIsolation: true
            }
        })

        // Use Edge UA to bypass Google's "secure browser" check
        authWin.webContents.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0")

        authWin.loadURL(url)
    })

    ipcMain.handle('open-app', async (_event: any, appName: string) => {
        const appMap: Record<string, string> = {
            'terminal': 'wt.exe',
            'browser': 'https://www.google.com',
            'mail': 'mailto:',
            'messages': 'https://web.whatsapp.com',
        }
        const target = appMap[appName.toLowerCase()]
        if (target) {
            try {
                await shell.openExternal(target)
            } catch (e) {
                console.error('Failed to open app:', e)
            }
        }
    })

    ipcMain.handle('lock-screen', () => {
        const { exec } = require('child_process')
        exec('rundll32.exe user32.dll,LockWorkStation')
    })

    ipcMain.handle('take-screenshot', () => {
        const { exec } = require('child_process')
        exec('snippingtool')
    })

    ipcMain.handle('send-notification', (_event: any, { title, body }: { title: string, body: string }) => {
        new Notification({ title, body }).show()
    })
}

app.whenReady().then(() => {
    setupIPC()
    createWindow()

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow()
        }
    })
})

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit()
        win = null
    }
})

export { }
