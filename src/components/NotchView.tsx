import { useState, useRef, useEffect, useMemo } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import NotchShape from './NotchShape'
import TabBar from './TabBar'
import HomeView from './HomeView'
import TrayView from './TrayView'
import ClipboardView from './ClipboardView'
import SearchView from './SearchView'
import { useThemeStore, useClipboardStore, useMusicStore } from '../stores'

interface NotchViewProps {
    isExpanded: boolean
    showSettings: boolean
    onToggleSettings: () => void
    onClose: () => void
    instant?: boolean
}

// ... existing imports
import AiView from './AiView'

type Tab = 'home' | 'tray' | 'clipboard' | 'search' | 'ai'

// ... existing NotchView component ...
const getSpringConfig = (speed: number) => ({
    type: 'spring' as const,
    stiffness: 400 / speed,
    damping: 35,
    mass: 0.7 * speed,
    restDelta: 0.001,
    restSpeed: 0.001,
})

// Fast spring for UI elements
const FAST_SPRING = {
    type: 'spring' as const,
    stiffness: 500,
    damping: 38,
    mass: 0.5,
    restDelta: 0.001,
}

export default function NotchView({
    isExpanded,
    onToggleSettings,
    instant = false,
}: NotchViewProps) {
    const [selectedTab, setSelectedTab] = useState<Tab>('home')
    const { showBattery, notchWidth, expandedWidth, animationSpeed, cornerRadius } = useThemeStore()
    const { addHistoryItem } = useClipboardStore()
    const contentRef = useRef<HTMLDivElement>(null)

    // Handle clipboard updates
    useEffect(() => {
        if (window.electronAPI && window.electronAPI.onClipboardUpdate) {
            window.electronAPI.onClipboardUpdate((item: any) => {
                // Determine if item is legacy string or new object
                if (typeof item === 'string') {
                    addHistoryItem({ type: 'text', content: item })
                } else {
                    addHistoryItem(item)
                }
            })
        }
    }, [addHistoryItem])
    const [contentHeight, setContentHeight] = useState(100)
    const lastHeightRef = useRef(100)
    const heightUpdateTimeoutRef = useRef<NodeJS.Timeout | null>(null)

    // Observe content height changes with optimized debouncing
    useEffect(() => {
        if (!contentRef.current) return

        const observer = new ResizeObserver(entries => {
            const height = entries[0].contentRect.height
            // Allow shrinking to any size, just keep a sanity floor of 1px
            const newHeight = Math.max(height, 1)

            // Always update local state immediately
            setContentHeight(newHeight)
            lastHeightRef.current = newHeight

            // Debounce Electron window update slightly
            if (heightUpdateTimeoutRef.current) {
                clearTimeout(heightUpdateTimeoutRef.current)
            }
            heightUpdateTimeoutRef.current = setTimeout(() => {
                if (isExpanded && window.electronAPI) {
                    (window.electronAPI as any).updateContentHeight(newHeight)
                }
            }, 50) // Faster 50ms debounce for responsiveness
        })

        observer.observe(contentRef.current)
        return () => {
            observer.disconnect()
            if (heightUpdateTimeoutRef.current) {
                clearTimeout(heightUpdateTimeoutRef.current)
            }
        }
    }, [isExpanded])

    // Global Media Listener
    useEffect(() => {
        if (window.electronAPI && (window.electronAPI as any).onMediaUpdate) {
            const { updateMedia } = useMusicStore.getState();

            (window.electronAPI as any).onMediaUpdate((info: any) => {
                updateMedia({
                    isPlaying: info.playing,
                    trackName: info.title || '',
                    artistName: info.artist || '',
                    position: info.position,
                    duration: info.duration
                })

                // Fetch album art if needed
                if (info.title && info.artist) {
                    const key = `${info.artist}-${info.title}`
                    const cached = localStorage.getItem('art-' + key)
                    if (cached) {
                        useMusicStore.getState().setAlbumArt(cached)
                    } else {
                        const query = encodeURIComponent(`${info.artist} ${info.title}`)
                        fetch(`https://itunes.apple.com/search?term=${query}&entity=song&limit=1`)
                            .then(res => res.json())
                            .then(data => {
                                if (data.results?.[0]?.artworkUrl100) {
                                    const art = data.results[0].artworkUrl100.replace('100x100', '600x600')
                                    useMusicStore.getState().setAlbumArt(art)
                                    localStorage.setItem('art-' + key, art)
                                }
                            }).catch(() => { })
                    }
                } else {
                    useMusicStore.getState().setAlbumArt(null)
                }
            })
            // return cleanup // If onMediaUpdate returns a cleanup fn
        }
    }, [])

    // Memoized spring config
    const springConfig = useMemo(() => getSpringConfig(animationSpeed), [animationSpeed])
    const prefersReducedMotion = useReducedMotion()
    const animConfig = prefersReducedMotion ? { duration: 0.15 } : springConfig
    const transitionConfig = instant ? { duration: 0 } : animConfig

    return (
        <motion.div
            initial={false}
            animate={{
                width: expandedWidth, // Always keep expanded width for smooth rolling up
                height: isExpanded ? contentHeight : 0, // Collapse vertically to 0
                opacity: isExpanded ? 1 : 0, // Fade out
            }}
            transition={{
                ...transitionConfig,
                // Override opacity transition for faster fade out when closing
                opacity: { duration: isExpanded ? 0.3 : 0.1 }
            }}
            style={{
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: isExpanded ? cornerRadius : 20,
                willChange: 'width, height, opacity',
            }}
        >
            {/* Background */}
            <NotchShape isExpanded={isExpanded} cornerRadius={isExpanded ? cornerRadius : 20} />

            {/* Expanded Content */}
            <motion.div
                ref={contentRef}
                initial={false}
                animate={{
                    opacity: isExpanded ? 1 : 0,
                    y: isExpanded ? 0 : -8,
                    scale: isExpanded ? 1 : 0.98,
                }}
                transition={{
                    opacity: { duration: 0.18, delay: isExpanded ? 0.02 : 0 },
                    y: FAST_SPRING,
                    scale: { duration: 0.2 },
                }}
                style={{
                    position: 'relative',
                    zIndex: 1,
                    width: expandedWidth,
                    height: 'fit-content', // Ensure it shrinks
                    pointerEvents: isExpanded ? 'auto' : 'none',
                    willChange: 'transform, opacity, height',
                }}
            >
                <ExpandedContent
                    selectedTab={selectedTab}
                    onSelectTab={setSelectedTab}
                    showBattery={showBattery}
                    onToggleSettings={onToggleSettings}
                    isExpanded={isExpanded}
                />
            </motion.div>
        </motion.div>
    )
}

interface ExpandedContentProps {
    selectedTab: Tab
    onSelectTab: (tab: Tab) => void
    showBattery: boolean
    onToggleSettings: () => void
    isExpanded: boolean
}

// ... imports
// import AiView from './AiView' (Removed duplicate)


// ... existing NotchView component ...

function ExpandedContent({
    selectedTab,
    onSelectTab,
    showBattery,
    onToggleSettings,
    isExpanded
}: ExpandedContentProps) {
    const { padding } = useThemeStore()
    const [isMenuOpen, setIsMenuOpen] = useState(false)

    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            {/* Tab Bar */}
            <TabBar
                selectedTab={selectedTab}
                onSelectTab={onSelectTab}
                showBattery={showBattery}
                onToggleSettings={onToggleSettings}
                onMenuToggle={setIsMenuOpen}
                isExpanded={isExpanded}
            />

            {/* Subtle Divider */}
            <div style={{
                height: 1,
                background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.08), transparent)',
                margin: '0 20px',
            }} />

            {/* Tab Content with AnimatePresence for smooth transitions */}
            <div style={{
                padding: `${padding}px`,
                paddingBottom: isMenuOpen ? 200 : padding, // Expand for menu
                display: 'flow-root',
                height: 'auto',
                transition: 'padding-bottom 0.3s'
            }}>
                <AnimatePresence mode="popLayout">
                    <motion.div
                        key={selectedTab}
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        transition={{
                            type: 'spring',
                            stiffness: 500,
                            damping: 35,
                            mass: 0.5,
                        }}
                        style={{ willChange: 'transform, opacity' }}
                    >
                        {selectedTab === 'home' && <HomeView />}
                        {selectedTab === 'tray' && <TrayView />}
                        {(selectedTab as string) === 'clipboard' && <ClipboardView />}
                        {(selectedTab as string) === 'search' && <SearchView />}
                        {selectedTab === 'ai' && <AiView />}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    )
}
