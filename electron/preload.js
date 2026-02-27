
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // Window state
    setExpanded: (expanded) => ipcRenderer.invoke('set-expanded', expanded),
    setSettingsOpen: (open) => ipcRenderer.invoke('set-settings-open', open),
    updateContentHeight: (height) => ipcRenderer.invoke('update-content-height', height),
    setAutoHide: (enabled) => ipcRenderer.invoke('set-auto-hide', enabled),
    setClosingBehavior: (mode) => ipcRenderer.invoke('set-closing-behavior', mode),
    setTopmostLevel: (level) => ipcRenderer.invoke('set-topmost-level', level),
    updateDimensions: (dimensions) => ipcRenderer.invoke('update-dimensions', dimensions),

    // System info
    getSystemInfo: (scope) => ipcRenderer.invoke('get-system-info', scope),

    // Actions
    openInExplorer: (path) => ipcRenderer.invoke('open-in-explorer', path),
    openExternal: (url) => ipcRenderer.invoke('open-external', url),
    openAuthWindow: (url) => ipcRenderer.invoke('open-auth-window', url),
    openApp: (app) => ipcRenderer.invoke('open-app', app),
    selectFile: () => ipcRenderer.invoke('select-file'),
    getFileIcon: (path) => ipcRenderer.invoke('get-file-icon', path),
    lockScreen: () => ipcRenderer.invoke('lock-screen'),
    takeScreenshot: () => ipcRenderer.invoke('take-screenshot'),
    recordScreen: () => ipcRenderer.invoke('record-screen'),
    triggerHotkey: (keys) => ipcRenderer.invoke('trigger-hotkey', keys),

    // Media control APIs
    onMediaUpdate: (callback) => {
        ipcRenderer.on('media-update', (_, data) => callback(data));
    },
    sendMediaCommand: (command, value) => ipcRenderer.invoke('send-media-command', command, value),

    // Plugin System
    ensurePluginsDir: () => ipcRenderer.invoke('ensure-plugins-dir'),
    getPlugins: () => ipcRenderer.invoke('get-plugins'),
    installPlugin: (path) => ipcRenderer.invoke('install-plugin', path),
    deletePlugin: (folderName) => ipcRenderer.invoke('delete-plugin', folderName),
    openPluginSettings: (settingsPath, pluginName) => ipcRenderer.invoke('open-plugin-settings', { settingsPath, pluginName }),

    // Media
    onVisibilityChange: (callback) => {
        ipcRenderer.on('visibility-change', (_event, value) => callback(value));
    },
    onMouseLeftNotch: (callback) => {
        ipcRenderer.on('mouse-left-notch', (_event, value) => callback(value));
    },
    onClipboardUpdate: (callback) => {
        ipcRenderer.on('clipboard-update', (_event, value) => callback(value));
    },
    startDrag: (filePath) => ipcRenderer.send('ondragstart', filePath),
    sendMediaCommand: (command, value) => ipcRenderer.send('media-command', { command, value }),
});
