/// <reference types="vite/client" />

interface Window {
    electronAPI: {
        setExpanded: (expanded: boolean) => Promise<void>
        setSettingsOpen: (open: boolean) => Promise<void>
        updateContentHeight: (height: number) => void
        setAutoHide: (enabled: boolean) => Promise<void>
        updateDimensions: (dimensions: { notchWidth: number, expandedWidth: number }) => Promise<void>
        getSystemInfo: (scope?: 'all' | 'cpu' | 'battery') => Promise<any>
        openApp: (appName: string) => void
        openFile: (filePath: string) => void
        mediaCommand: (command: string, value?: any) => void
        getBatteryStatus: () => Promise<any>
        onBatteryUpdate: (callback: (info: any) => void) => void
        onMediaUpdate: (callback: (info: any) => void) => void
        selectFile: () => Promise<string | null>
        getFileIcon: (path: string) => Promise<string | null>
        recordScreen: () => Promise<void>
        lockScreen: () => Promise<void>
        takeScreenshot: () => Promise<void>
        triggerHotkey: (keys: string) => Promise<void>
        onVisibilityChange: (callback: (visible: boolean) => void) => void
        onClipboardUpdate: (callback: (text: string) => void) => void
        onMouseLeftNotch: (callback: () => void) => void
        // File features
        openInExplorer: (path: string) => Promise<void>
        openExternal: (url: string) => Promise<void>
        openAuthWindow: (url: string) => Promise<void>
        startDrag: (path: string) => void
        sendNotification: (options: { title: string, body: string }) => Promise<void>

        // Plugins
        ensurePluginsDir: () => Promise<string>
        getPlugins: () => Promise<any[]>
        installPlugin: (path: string) => Promise<{ success: boolean, error?: string }>
        deletePlugin: (folderName: string) => Promise<{ success: boolean, error?: string }>
        openPluginSettings: (settingsPath: string, pluginName: string) => Promise<void>
    }
}
