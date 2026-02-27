// Use CommonJS require for Electron in preload
const { contextBridge, ipcRenderer } = require('electron')

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    setExpanded: (expanded: boolean) => ipcRenderer.invoke('set-expanded', expanded),
    setSettingsOpen: (open: boolean) => ipcRenderer.invoke('set-settings-open', open),
    updateContentHeight: (height: number) => ipcRenderer.invoke('update-content-height', height),
    getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
    openInExplorer: (filePath: string) => ipcRenderer.invoke('open-in-explorer', filePath),
    openExternal: (url: string) => ipcRenderer.invoke('open-external', url),
    openAuthWindow: (url: string) => ipcRenderer.invoke('open-auth-window', url),
    openApp: (appName: string) => ipcRenderer.invoke('open-app', appName),
    lockScreen: () => ipcRenderer.invoke('lock-screen'),
    takeScreenshot: () => ipcRenderer.invoke('take-screenshot'),
    setAutoHide: (enabled: boolean) => ipcRenderer.invoke('set-auto-hide', enabled),
    updateDimensions: (dims: { notchWidth: number, expandedWidth: number }) => ipcRenderer.invoke('update-dimensions', dims),
    triggerHotkey: (hotkey: string) => ipcRenderer.invoke('trigger-hotkey', hotkey),
    onVisibilityChange: (callback: (visible: boolean) => void) => {
        ipcRenderer.on('visibility-change', (_event, visible) => callback(visible))
    },
    onClipboardUpdate: (callback: (text: string) => void) => {
        ipcRenderer.on('clipboard-update', (_event, text) => callback(text))
    },
    onMouseLeftNotch: (callback: () => void) => {
        ipcRenderer.on('mouse-left-notch', () => callback())
    },
    sendNotification: (options: { title: string, body: string }) => ipcRenderer.invoke('send-notification', options)
})

// Type declaration for the window object
declare global {
    interface Window {
        electronAPI: {
            setExpanded: (expanded: boolean) => Promise<{ isExpanded: boolean; isSettingsOpen: boolean }>
            setSettingsOpen: (open: boolean) => Promise<{ isExpanded: boolean; isSettingsOpen: boolean }>
            updateContentHeight: (height: number) => Promise<void>
            getSystemInfo: () => Promise<{
                cpuUsage: number
                memoryUsage: number
                batteryPercent: number
                isCharging: boolean
                networkUp: number
                networkDown: number
                diskUsage: number
            }>
            openInExplorer: (filePath: string) => Promise<void>
            openExternal: (url: string) => Promise<void>
            openAuthWindow: (url: string) => Promise<void>
            openApp: (appName: string) => Promise<void>
            lockScreen: () => Promise<void>
            takeScreenshot: () => Promise<void>
            setAutoHide: (enabled: boolean) => Promise<void>
            updateDimensions: (dims: { notchWidth: number, expandedWidth: number }) => Promise<void>
            triggerHotkey: (hotkey: string) => Promise<void>
            onVisibilityChange: (callback: (visible: boolean) => void) => void
            onClipboardUpdate: (callback: (text: string) => void) => void
            onMouseLeftNotch: (callback: () => void) => void
        }
    }
}

export { }
