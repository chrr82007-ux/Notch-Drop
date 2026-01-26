import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Widget Types
export type WidgetType = 'music' | 'calendar' | 'weather' | 'cpu' | 'clock' | 'shortcuts' | 'tasks' | 'actions' | 'empty' | 'note' | 'launcher' | 'focus' | 'timer'
export type WidgetSize = 'small' | 'medium' | 'large'

export interface WidgetItem {
    id: string
    type: WidgetType
    align?: 'left' | 'right'  // For small widgets only
    pinned?: boolean
}

export const widgetInfo: Record<WidgetType, { icon: string; displayName: string; defaultSize: WidgetSize }> = {
    music: { icon: '🎵', displayName: 'Music', defaultSize: 'medium' },
    calendar: { icon: '📅', displayName: 'Calendar', defaultSize: 'small' },
    weather: { icon: '⛅', displayName: 'Weather', defaultSize: 'small' },
    cpu: { icon: '💻', displayName: 'CPU Stats', defaultSize: 'medium' },
    clock: { icon: '🕐', displayName: 'Clock', defaultSize: 'small' },
    shortcuts: { icon: '🔗', displayName: 'Shortcuts', defaultSize: 'medium' },
    tasks: { icon: '✅', displayName: 'Tasks', defaultSize: 'large' },
    actions: { icon: '⚡', displayName: 'Actions', defaultSize: 'medium' },
    empty: { icon: '⬜', displayName: 'Spacer', defaultSize: 'small' },
    note: { icon: '📝', displayName: 'Quick Note', defaultSize: 'medium' },
    launcher: { icon: '🚀', displayName: 'Launcher', defaultSize: 'medium' },
    focus: { icon: '🌙', displayName: 'Focus', defaultSize: 'small' },
    timer: { icon: '⏱️', displayName: 'Timer', defaultSize: 'small' },
}

interface WidgetState {
    activeItems: WidgetItem[]
    widgetSizes: Record<string, WidgetSize>

    // Actions
    addWidget: (type: WidgetType) => void
    removeWidget: (id: string) => void
    toggleWidget: (type: WidgetType) => void
    isWidgetActive: (type: WidgetType) => boolean
    getSize: (type: WidgetType) => WidgetSize
    setSize: (id: string, size: WidgetSize) => void
    setActiveItems: (items: WidgetItem[]) => void
    moveItem: (fromIndex: number, toIndex: number) => void
    toggleAlign: (id: string) => void
    setAlign: (id: string, align: 'left' | 'right') => void
    togglePin: (id: string) => void
}

export const useWidgetStore = create<WidgetState>()(
    persist(
        (set, get) => ({
            activeItems: [
                { id: 'widget-1', type: 'music' },
                { id: 'widget-2', type: 'calendar' },
                { id: 'widget-3', type: 'weather' },
            ],
            widgetSizes: {},

            addWidget: (type) => {
                const id = `widget-${Date.now()}`
                set((state) => ({
                    activeItems: [...state.activeItems, { id, type }]
                }))
            },

            removeWidget: (id) => {
                set((state) => ({
                    activeItems: state.activeItems.filter(item => item.id !== id)
                }))
            },

            toggleWidget: (type) => {
                const state = get()
                const existing = state.activeItems.find(item => item.type === type)
                if (existing) {
                    state.removeWidget(existing.id)
                } else {
                    state.addWidget(type)
                }
            },

            isWidgetActive: (type) => {
                return get().activeItems.some(item => item.type === type)
            },

            getSize: (type) => {
                return get().widgetSizes[type] || widgetInfo[type].defaultSize
            },

            setSize: (id, size) => {
                const item = get().activeItems.find(i => i.id === id)
                if (item) {
                    set((state) => ({
                        widgetSizes: { ...state.widgetSizes, [item.type]: size }
                    }))
                }
            },

            setActiveItems: (items) => {
                set({ activeItems: items })
            },

            moveItem: (fromIndex, toIndex) => {
                set((state) => {
                    const items = [...state.activeItems]
                    const [moved] = items.splice(fromIndex, 1)
                    items.splice(toIndex, 0, moved)
                    return { activeItems: items }
                })
            },

            toggleAlign: (id) => {
                set((state) => ({
                    activeItems: state.activeItems.map(item =>
                        item.id === id
                            ? { ...item, align: item.align === 'right' ? 'left' : 'right' }
                            : item
                    )
                }))
            },

            setAlign: (id: string, align: 'left' | 'right') => {
                set((state) => ({
                    activeItems: state.activeItems.map(item =>
                        item.id === id ? { ...item, align } : item
                    )
                }))
            },
            togglePin: (id: string) => {
                set((state) => ({
                    activeItems: state.activeItems.map(item =>
                        item.id === id ? { ...item, pinned: !item.pinned } : item
                    )
                }))
            },
        }),
        {
            name: 'notchdrop-widgets',
        }
    )
)

// Theme & Settings Store
type Theme = 'dark' | 'frosted' | 'sunset' | 'ocean' | 'frosted-grey' | 'custom'

export interface CustomTheme {
    bgPrimary: string
    bgSecondary: string
    borderColor: string
    textPrimary: string
    accentColor: string
    blurAmount: number
}

interface SettingsState {
    theme: Theme
    showBattery: boolean
    launchAtLogin: boolean
    autoHide: boolean
    notchWidth: number
    expandedWidth: number
    expandedHeight: number
    animationSpeed: number // 1 = normal, 0.5 = fast, 2 = slow
    cornerRadius: number
    padding: number
    widgetGap: number
    shadowIntensity: number // 0 to 1
    textScaling: number // 0.8 to 1.2
    showNotchPill: boolean
    maxClipboardHistory: number
    closingBehavior: 'auto' | 'toggle'

    // New Settings
    reduceMotion: boolean
    privacyMode: boolean
    alwaysOnTopAdvanced: boolean
    hotkeys: Record<string, string> // e.g., { 'toggleNotch': 'Mod+N' }

    customTheme: CustomTheme

    // Actions
    setTheme: (theme: Theme) => void
    setShowBattery: (show: boolean) => void
    setLaunchAtLogin: (launch: boolean) => void
    setAutoHide: (autoHide: boolean) => void
    setNotchWidth: (width: number) => void
    setExpandedWidth: (width: number) => void
    setExpandedHeight: (height: number) => void
    setAnimationSpeed: (speed: number) => void
    setCornerRadius: (radius: number) => void
    setPadding: (padding: number) => void
    setWidgetGap: (gap: number) => void
    setShadowIntensity: (intensity: number) => void
    setTextScaling: (scale: number) => void
    setShowNotchPill: (show: boolean) => void
    setMaxClipboardHistory: (max: number) => void
    setClosingBehavior: (mode: 'auto' | 'toggle') => void
    setReduceMotion: (enabled: boolean) => void
    setPrivacyMode: (enabled: boolean) => void
    setAlwaysOnTopAdvanced: (enabled: boolean) => void
    setHotkey: (action: string, keys: string) => void
    updateCustomTheme: (updates: Partial<CustomTheme>) => void
    resetSettings: () => void
}

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set, get) => ({
            theme: 'dark',
            showBattery: true,
            launchAtLogin: false,
            autoHide: true,
            notchWidth: 220,
            expandedWidth: 420,
            expandedHeight: 500,
            animationSpeed: 1,
            cornerRadius: 24,
            padding: 14,
            widgetGap: 10,
            shadowIntensity: 0.4,
            textScaling: 1,

            showNotchPill: false, // Collapsed pill removed
            maxClipboardHistory: 10,
            closingBehavior: 'auto',

            reduceMotion: false,
            privacyMode: false,
            alwaysOnTopAdvanced: false,
            hotkeys: {
                toggleNotch: 'command+n',
                playPause: 'command+space',
                nextTrack: 'command+right',
                prevTrack: 'command+left'
            },

            customTheme: {
                bgPrimary: '#1a1a1a',
                bgSecondary: 'rgba(255, 255, 255, 0.1)',
                borderColor: 'rgba(255, 255, 255, 0.2)',
                textPrimary: '#ffffff',
                accentColor: '#0a84ff',
                blurAmount: 40
            },

            setTheme: (theme) => {
                document.documentElement.setAttribute('data-theme', theme)
                if (theme === 'custom') {
                    const ct = get().customTheme
                    const root = document.documentElement
                    root.style.setProperty('--bg-primary', ct.bgPrimary)
                    root.style.setProperty('--bg-secondary', ct.bgSecondary)
                    root.style.setProperty('--border-color', ct.borderColor)
                    root.style.setProperty('--text-primary', ct.textPrimary)
                    root.style.setProperty('--accent-blue', ct.accentColor)
                    root.style.setProperty('--blur-amount', `${ct.blurAmount}px`)
                } else {
                    // Reset inline styles if switching back to preset themes
                    const root = document.documentElement
                    root.style.removeProperty('--bg-primary')
                    root.style.removeProperty('--bg-secondary')
                    root.style.removeProperty('--border-color')
                    root.style.removeProperty('--text-primary')
                    root.style.removeProperty('--accent-blue')
                    root.style.removeProperty('--blur-amount')
                }
                set({ theme })
            },
            setShowBattery: (showBattery) => set({ showBattery }),
            setLaunchAtLogin: (launchAtLogin) => {
                set({ launchAtLogin })
                if (window.electronAPI && (window.electronAPI as any).setLaunchAtLogin) {
                    (window.electronAPI as any).setLaunchAtLogin(launchAtLogin)
                }
            },
            setAutoHide: (autoHide) => set({ autoHide }),
            setNotchWidth: (notchWidth) => set({ notchWidth }),
            setExpandedWidth: (expandedWidth) => set({ expandedWidth }),
            setExpandedHeight: (expandedHeight) => set({ expandedHeight }),
            setAnimationSpeed: (animationSpeed) => set({ animationSpeed }),
            setCornerRadius: (cornerRadius) => set({ cornerRadius }),
            setPadding: (padding) => set({ padding }),
            setWidgetGap: (widgetGap) => set({ widgetGap }),
            setShadowIntensity: (shadowIntensity) => set({ shadowIntensity }),
            setTextScaling: (textScaling) => set({ textScaling }),
            setShowNotchPill: (showNotchPill) => set({ showNotchPill }),
            setMaxClipboardHistory: (maxClipboardHistory) => set({ maxClipboardHistory }),
            setClosingBehavior: (closingBehavior) => {
                set({ closingBehavior })
                if (window.electronAPI && (window.electronAPI as any).setClosingBehavior) {
                    (window.electronAPI as any).setClosingBehavior(closingBehavior)
                }
            },
            setReduceMotion: (reduceMotion) => set({ reduceMotion }),
            setPrivacyMode: (privacyMode) => set({ privacyMode }),
            setAlwaysOnTopAdvanced: (enabled) => {
                set({ alwaysOnTopAdvanced: enabled })
                if (window.electronAPI && (window.electronAPI as any).setTopmostLevel) {
                    (window.electronAPI as any).setTopmostLevel(enabled ? 'screen-saver' : 'normal')
                }
            },
            setHotkey: (action, keys) => set(state => ({
                hotkeys: { ...state.hotkeys, [action]: keys }
            })),
            updateCustomTheme: (updates) => {
                set((state) => {
                    const newTheme = { ...state.customTheme, ...updates }
                    if (state.theme === 'custom') {
                        const root = document.documentElement
                        if (updates.bgPrimary) root.style.setProperty('--bg-primary', updates.bgPrimary)
                        if (updates.bgSecondary) root.style.setProperty('--bg-secondary', updates.bgSecondary)
                        if (updates.borderColor) root.style.setProperty('--border-color', updates.borderColor)
                        if (updates.textPrimary) root.style.setProperty('--text-primary', updates.textPrimary)
                        if (updates.accentColor) root.style.setProperty('--accent-blue', updates.accentColor)
                        if (updates.blurAmount !== undefined) root.style.setProperty('--blur-amount', `${updates.blurAmount}px`)
                    }
                    return { customTheme: newTheme }
                })
            },
            resetSettings: () => {
                const root = document.documentElement
                root.style.removeProperty('--bg-primary')
                root.style.removeProperty('--bg-secondary')
                root.style.removeProperty('--border-color')
                root.style.removeProperty('--text-primary')
                root.style.removeProperty('--accent-blue')
                root.style.removeProperty('--blur-amount')
                set({
                    theme: 'dark',
                    autoHide: true,
                    notchWidth: 220,
                    expandedWidth: 420,
                    expandedHeight: 500,
                    animationSpeed: 1,
                    cornerRadius: 24,
                    padding: 14,
                    widgetGap: 10,
                    shadowIntensity: 0.4,
                    textScaling: 1,
                    showBattery: true,
                    reduceMotion: false,
                    privacyMode: false,
                    alwaysOnTopAdvanced: false,
                    hotkeys: {
                        toggleNotch: 'command+n',
                        playPause: 'command+space',
                        nextTrack: 'command+right',
                        prevTrack: 'command+left'
                    }
                })
            }
        }),
        {
            name: 'notchdrop-settings',
            onRehydrateStorage: () => (state) => {
                if (state) {
                    document.documentElement.setAttribute('data-theme', state.theme)
                    if (state.theme === 'custom' && state.customTheme) {
                        const ct = state.customTheme
                        const root = document.documentElement
                        root.style.setProperty('--bg-primary', ct.bgPrimary)
                        root.style.setProperty('--bg-secondary', ct.bgSecondary)
                        root.style.setProperty('--border-color', ct.borderColor)
                        root.style.setProperty('--text-primary', ct.textPrimary)
                        root.style.setProperty('--accent-blue', ct.accentColor)
                        root.style.setProperty('--blur-amount', `${ct.blurAmount}px`)
                    }
                }
            },
        }
    )
)

// Export as useThemeStore for compatibility
export const useThemeStore = useSettingsStore

// Clipboard Manager Store
interface ClipboardItem {
    id: string
    type: 'text' | 'image'
    content: string // text or dataURL
    timestamp: number
}

interface ClipboardState {
    history: ClipboardItem[]
    addHistoryItem: (item: { type: 'text' | 'image', content: string }) => void
    clearHistory: () => void
    removeItem: (id: string) => void
}

export const useClipboardStore = create<ClipboardState>()(
    persist(
        (set) => ({
            history: [],
            addHistoryItem: (item) => set((state) => {
                const maxItems = useSettingsStore.getState().maxClipboardHistory || 10

                // Deduplicate logic
                if (state.history.length > 0) {
                    const last = state.history[0]
                    if (last.type === item.type && last.content === item.content) {
                        return state
                    }
                }

                const newItem: ClipboardItem = {
                    id: Math.random().toString(36),
                    type: item.type,
                    content: item.content,
                    timestamp: Date.now()
                }

                return { history: [newItem, ...state.history].slice(0, maxItems) }
            }),
            clearHistory: () => set({ history: [] }),
            removeItem: (id) => set((state) => ({ history: state.history.filter(h => h.id !== id) })),
        }),
        { name: 'notchdrop-clipboard' }
    )
)

// Pomodoro Store
interface PomodoroState {
    timeLeft: number
    isRunning: boolean
    mode: 'work' | 'break' | 'long-break'
    sessions: number
    config: { work: number, break: number, longBreak: number }
    tick: () => void
    toggle: () => void
    reset: () => void
    setMode: (mode: 'work' | 'break' | 'long-break') => void
}

export const usePomodoroStore = create<PomodoroState>()((set) => ({
    timeLeft: 25 * 60,
    isRunning: false,
    mode: 'work',
    sessions: 0,
    config: { work: 25 * 60, break: 5 * 60, longBreak: 15 * 60 },
    tick: () => set((state) => {
        if (!state.isRunning) return state
        if (state.timeLeft <= 0) return { isRunning: false }
        return { timeLeft: state.timeLeft - 1 }
    }),
    toggle: () => set((state) => ({ isRunning: !state.isRunning })),
    reset: () => set((state) => ({ timeLeft: state.mode === 'long-break' ? state.config.longBreak : state.config[state.mode], isRunning: false })),
    setMode: (mode) => set((state) => ({ mode, timeLeft: mode === 'long-break' ? state.config.longBreak : state.config[mode], isRunning: false })),
}))

// Quick Note Store
interface NoteState {
    content: string
    setContent: (content: string) => void
}

export const useNoteStore = create<NoteState>()(
    persist(
        (set) => ({
            content: '',
            setContent: (content) => set({ content }),
        }),
        { name: 'notchdrop-notes' }
    )
)

// System Stats Store
interface SystemStats {
    networkUp: number // bytes/s
    networkDown: number // bytes/s
    diskLoad: number // 0-1
}

interface SystemStore {
    stats: SystemStats
    updateStats: (stats: Partial<SystemStats>) => void
}

export const useSystemStore = create<SystemStore>((set) => ({
    stats: { networkUp: 0, networkDown: 0, diskLoad: 0 },
    updateStats: (newStats) => set((state) => ({ stats: { ...state.stats, ...newStats } })),
}))

// File Tray Store (Renamed Drop Zone concept)
interface FileTrayState {
    files: { path: string; name: string }[]
    addFiles: (paths: string[]) => void
    removeFile: (path: string) => void
    clearFiles: () => void
}

export const useFileTrayStore = create<FileTrayState>((set) => ({
    files: [],

    addFiles: (paths) => {
        set((state) => {
            const newFiles = paths
                .filter(path => !state.files.some(f => f.path === path))
                .map(path => ({
                    path,
                    name: path.split(/[\\/]/).pop() || path
                }))
            return { files: [...state.files, ...newFiles] }
        })
    },

    removeFile: (path) => {
        set((state) => ({
            files: state.files.filter(f => f.path !== path)
        }))
    },

    clearFiles: () => set({ files: [] }),
}))

// Tasks Store
export interface TaskItem {
    id: string
    title: string
    isCompleted: boolean
}

interface TasksState {
    tasks: TaskItem[]
    addTask: (title: string) => void
    toggleTask: (id: string) => void
    removeTask: (id: string) => void
    updateTask: (id: string, title: string) => void
}

export const useTasksStore = create<TasksState>()(
    persist(
        (set) => ({
            tasks: [
                { id: '1', title: 'Check Email', isCompleted: false },
                { id: '2', title: 'Code Review', isCompleted: true },
                { id: '3', title: 'Daily Standup', isCompleted: false },
            ],

            addTask: (title) => {
                const id = `task-${Date.now()}`
                set((state) => ({
                    tasks: [...state.tasks, { id, title, isCompleted: false }]
                }))
            },

            updateTask: (id, title) => {
                set((state) => ({
                    tasks: state.tasks.map(t =>
                        t.id === id ? { ...t, title } : t
                    )
                }))
            },

            toggleTask: (id) => {
                set((state) => ({
                    tasks: state.tasks.map(t =>
                        t.id === id ? { ...t, isCompleted: !t.isCompleted } : t
                    )
                }))
            },

            removeTask: (id) => {
                set((state) => ({
                    tasks: state.tasks.filter(t => t.id !== id)
                }))
            },
        }),
        {
            name: 'notchdrop-tasks',
        }
    )
)

// Music Store
interface MusicState {
    isPlaying: boolean
    trackName: string
    artistName: string
    albumArt: string | null
    position: number
    duration: number
    updateMedia: (info: Partial<MusicState>) => void
    setAlbumArt: (url: string | null) => void
}

export const useMusicStore = create<MusicState>((set) => ({
    isPlaying: false,
    trackName: '',
    artistName: '',
    albumArt: null,
    position: 0,
    duration: 1,

    updateMedia: (info) => set((state) => ({ ...state, ...info })),
    setAlbumArt: (url) => set({ albumArt: url }),
}))

// Shortcuts Store
export interface ShortcutItem {
    id: string
    name: string
    path: string
    icon?: string
}

interface ShortcutsState {
    shortcuts: ShortcutItem[]
    addShortcut: (name: string, path: string, icon?: string) => void
    removeShortcut: (id: string) => void
}

export const useShortcutsStore = create<ShortcutsState>()(
    persist(
        (set) => ({
            shortcuts: [],
            addShortcut: (name, path, icon) => {
                set((state) => {
                    console.log('Adding shortcut:', name, path)
                    if (state.shortcuts.length >= 6) {
                        console.warn('Max shortcuts reached')
                        return state
                    }
                    const id = `sc-${Date.now()}`
                    return { shortcuts: [...state.shortcuts, { id, name, path, icon }] }
                })
            },
            removeShortcut: (id) => {
                set((state) => ({
                    shortcuts: state.shortcuts.filter(s => s.id !== id)
                }))
            }
        }),
        {
            name: 'notchdrop-shortcuts',
        }
    )
)

// Actions Store (Hotkeys)
export interface ActionItem {
    id: string
    name: string
    hotkey: string // e.g., 'Ctrl+C'
    color: string
}

interface ActionsState {
    actions: ActionItem[]
    addAction: (name: string, hotkey: string, color: string) => void
    removeAction: (id: string) => void
}

export const useActionsStore = create<ActionsState>()(
    persist(
        (set) => ({
            actions: [],
            addAction: (name, hotkey, color) => {
                set((state) => {
                    if (state.actions.length >= 6) return state
                    const id = `act-${Date.now()}`
                    return { actions: [...state.actions, { id, name, hotkey, color }] }
                })
            },
            removeAction: (id) => {
                set((state) => ({
                    actions: state.actions.filter(a => a.id !== id)
                }))
            }
        }),
        {
            name: 'notchdrop-actions',
        }
    )
)
// Timer Store
interface TimerState {
    timeLeft: number
    isRunning: boolean
    totalTime: number
    tick: () => void
    toggle: () => void
    reset: (seconds?: number) => void
    setTime: (seconds: number) => void
}

export const useTimerStore = create<TimerState>()(
    persist(
        (set) => ({
            timeLeft: 60,
            isRunning: false,
            totalTime: 60,
            tick: () => set((state) => {
                if (!state.isRunning) return state
                if (state.timeLeft <= 0) return { isRunning: false }
                return { timeLeft: state.timeLeft - 1 }
            }),
            toggle: () => set((state) => ({ isRunning: !state.isRunning })),
            reset: (seconds) => set((state) => ({
                timeLeft: seconds ?? state.totalTime,
                isRunning: false,
                totalTime: seconds ?? state.totalTime
            })),
            setTime: (seconds) => set({ timeLeft: seconds, totalTime: seconds, isRunning: false })
        }),
        { name: 'notchdrop-timer' }
    )
)

// Focus Store
interface FocusState {
    isFocusMode: boolean
    toggleFocusMode: () => void
}

export const useFocusStore = create<FocusState>()(
    persist(
        (set) => ({
            isFocusMode: false,
            toggleFocusMode: () => set((state) => {
                const newValue = !state.isFocusMode
                // Optional: Trigger native DND here via IPC if possible
                return { isFocusMode: newValue }
            })
        }),
        { name: 'notchdrop-focus' }
    )
)
