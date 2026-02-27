import { useState, useEffect, useCallback, useRef, useLayoutEffect } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import NotchView from './components/NotchView'
import SettingsView from './components/SettingsView'
import { useThemeStore, usePomodoroStore } from './stores'

// Optimized spring config for butter-smooth animations
const SMOOTH_SPRING = {
    type: "spring" as const,
    stiffness: 400,
    damping: 35,
    mass: 0.8,
    restDelta: 0.001,
    restSpeed: 0.001,
}

const FAST_SPRING = {
    type: "spring" as const,
    stiffness: 500,
    damping: 40,
    mass: 0.6,
    restDelta: 0.001,
    restSpeed: 0.001,
}

export default function App() {
    const [isExpanded, setIsExpanded] = useState(true)
    const containerRef = useRef<HTMLDivElement>(null)
    const collapseTimeoutRef = useRef<number | null>(null)
    const isAnimatingRef = useRef(false)
    const [justOpened, setJustOpened] = useState(false)
    const { theme, autoHide, notchWidth, expandedWidth, textScaling, isSettingsOpen, toggleSettings } = useThemeStore()
    const prefersReducedMotion = useReducedMotion()

    const isExpandedRef = useRef(isExpanded)
    const showSettingsRef = useRef(isSettingsOpen)

    useLayoutEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)
        document.documentElement.style.fontSize = `${textScaling * 100}%`
    }, [theme, textScaling])

    useEffect(() => {
        isExpandedRef.current = isExpanded
        showSettingsRef.current = isSettingsOpen
    }, [isExpanded, isSettingsOpen])

    // Global Pomodoro Ticker
    useEffect(() => {
        const interval = setInterval(() => {
            if (usePomodoroStore.getState().isRunning) {
                usePomodoroStore.getState().tick()
            }
        }, 1000)
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (window.electronAPI) {
                window.electronAPI.setAutoHide(autoHide)
                window.electronAPI.updateDimensions({ notchWidth, expandedWidth })
            }
        }, 50)
        return () => clearTimeout(timeoutId)
    }, [autoHide, notchWidth, expandedWidth])

    const handleSetExpanded = useCallback(async (expanded: boolean) => {
        if (expanded && isAnimatingRef.current) return

        isAnimatingRef.current = true
        setIsExpanded(expanded)

        if (!expanded) {
            toggleSettings(false)
        }

        if (window.electronAPI) {
            await window.electronAPI.setExpanded(expanded)
        }

        setTimeout(() => {
            isAnimatingRef.current = false
        }, 300)
    }, [toggleSettings])

    const handleSetSettings = useCallback(async (open: boolean) => {
        toggleSettings(open)
    }, [toggleSettings])

    const clearCollapseTimeout = useCallback(() => {
        if (collapseTimeoutRef.current) {
            clearTimeout(collapseTimeoutRef.current)
            collapseTimeoutRef.current = null
        }
    }, [])

    const handleMouseEnter = useCallback(() => {
        clearCollapseTimeout()
        if (!isExpanded && !isAnimatingRef.current) {
            handleSetExpanded(true)
        }
    }, [clearCollapseTimeout, isExpanded, handleSetExpanded])

    const handleMouseLeave = useCallback(() => {
        if (isExpanded && !showSettingsRef.current) {
            clearCollapseTimeout()
            collapseTimeoutRef.current = window.setTimeout(() => {
                handleSetExpanded(false)
            }, 200)
        }
    }, [isExpanded, clearCollapseTimeout, handleSetExpanded])

    useEffect(() => {
        if (!isSettingsOpen && isExpanded) {
            const isMouseIn = containerRef.current?.matches(':hover')
            if (!isMouseIn) {
                handleMouseLeave()
            }
        }
    }, [isSettingsOpen, isExpanded, handleMouseLeave])

    const [isVisible, setIsVisible] = useState(false)

    useEffect(() => {
        if (!window.electronAPI) {
            setIsVisible(true)
            return
        }

        window.electronAPI.onVisibilityChange?.((visible: boolean) => {
            requestAnimationFrame(() => {
                if (visible && !isExpandedRef.current && !isAnimatingRef.current) {
                    setJustOpened(true)
                    setTimeout(() => setJustOpened(false), 200)
                    setIsVisible(true)
                    handleSetExpanded(true)
                } else {
                    setIsVisible(visible)
                }
            })
        })

        window.electronAPI.onMouseLeftNotch?.(() => {
            if (isExpandedRef.current && !showSettingsRef.current) {
                handleMouseLeave()
            }
        })
    }, [handleSetExpanded, handleMouseLeave])

    const springConfig = prefersReducedMotion ? { duration: 0.15 } : SMOOTH_SPRING

    return (
        <motion.div
            ref={containerRef}
            initial={{ y: -80, opacity: 0 }}
            animate={{
                y: isVisible ? 0 : -80,
                opacity: isVisible ? 1 : 0
            }}
            transition={springConfig}
            style={{
                display: 'flex',
                alignItems: 'flex-start',
                width: 'fit-content',
                margin: '0 auto',
                willChange: 'transform, opacity',
            }}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <NotchView
                isExpanded={isExpanded}
                showSettings={isSettingsOpen}
                onToggleSettings={() => handleSetSettings(!isSettingsOpen)}
                onClose={() => handleSetExpanded(false)}
                instant={justOpened}
            />

            <AnimatePresence mode="popLayout">
                {isSettingsOpen && (
                    <motion.div
                        initial={{ opacity: 0, x: 30, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 30, scale: 0.95 }}
                        transition={FAST_SPRING}
                        style={{
                            marginLeft: 20,
                            willChange: 'transform, opacity',
                        }}
                        onMouseEnter={handleMouseEnter}
                        onMouseLeave={handleMouseLeave}
                    >
                        <SettingsView onClose={() => handleSetSettings(false)} />
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}
