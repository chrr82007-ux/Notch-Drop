import { useState, useEffect } from 'react'
import { useWidgetStore, widgetInfo, WidgetType } from '../stores'
import { motion, AnimatePresence } from 'framer-motion'

interface TabBarProps {
    selectedTab: 'home' | 'tray' | 'clipboard' | 'search' | 'ai'
    onSelectTab: (tab: 'home' | 'tray' | 'clipboard' | 'search' | 'ai') => void
    showBattery: boolean // Kept for interface compatibility but unused
    onToggleSettings: () => void
    onMenuToggle?: (isOpen: boolean) => void
    isExpanded: boolean
}

export default function TabBar({
    selectedTab,
    onSelectTab,
    // showBattery, // Unused
    onToggleSettings,
    onMenuToggle,
    isExpanded
}: TabBarProps) {
    const { toggleWidget, isWidgetActive } = useWidgetStore()

    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            padding: '12px 16px 8px',
        }}>
            {/* Tab Buttons */}
            <div style={{ display: 'flex', gap: 4 }}>
                <TabButton
                    icon=""
                    label="Home"
                    isActive={selectedTab === 'home'}
                    onClick={() => onSelectTab('home')}
                />
                <TabButton
                    icon=""
                    label="Tray"
                    isActive={selectedTab === 'tray'}
                    onClick={() => onSelectTab('tray')}
                />
                <TabButton
                    icon=""
                    label="Clips"
                    isActive={selectedTab === 'clipboard'}
                    onClick={() => onSelectTab('clipboard')}
                />
                <TabButton
                    icon=""
                    label="Search"
                    isActive={selectedTab === 'search'}
                    // @ts-ignore
                    onClick={() => onSelectTab('search')}
                />
                <TabButton
                    icon=""
                    label="Ask AI"
                    isActive={selectedTab === 'ai'}
                    // @ts-ignore
                    onClick={() => onSelectTab('ai')}
                />

                {/* Add Widget Menu */}
                <WidgetMenu
                    onToggleWidget={toggleWidget}
                    isWidgetActive={isWidgetActive}
                    onToggle={onMenuToggle}
                    isExpanded={isExpanded}
                />
            </div>

            <div style={{ flex: 1 }} />

            {/* Settings Button */}
            <button
                onClick={onToggleSettings}
                className="icon-btn"
                style={{ marginLeft: 4 }}
                title="Settings"
            >
                ⋯
            </button>
        </div>
    )
}

interface TabButtonProps {
    icon: string
    label: string
    isActive: boolean
    onClick: () => void
}

function TabButton({ icon, label, isActive, onClick }: TabButtonProps) {
    return (
        <button
            onClick={onClick}
            className={`tab-btn ${isActive ? 'active' : ''}`}
        >
            {icon && <span style={{ fontSize: 11 }}>{icon}</span>}
            <span>{label}</span>
        </button>
    )
}

interface WidgetMenuProps {
    onToggleWidget: (type: WidgetType) => void
    isWidgetActive: (type: WidgetType) => boolean
    onToggle?: (isOpen: boolean) => void
    isExpanded: boolean
}

function WidgetMenu({ onToggleWidget, isWidgetActive, onToggle, isExpanded }: WidgetMenuProps) {
    const [isOpen, setIsOpen] = useState(false)

    useEffect(() => {
        if (!isExpanded) setIsOpen(false)
    }, [isExpanded])

    useEffect(() => {
        if (isOpen) {
            const close = () => setIsOpen(false)
            // Small delay to prevent the plus button click from immediately closing it
            const timeout = setTimeout(() => {
                window.addEventListener('click', close)
            }, 10)
            return () => {
                clearTimeout(timeout)
                window.removeEventListener('click', close)
            }
        }
    }, [isOpen])

    useEffect(() => {
        onToggle?.(isOpen)
    }, [isOpen, onToggle])

    const widgetTypes: WidgetType[] = ['music', 'calendar', 'weather', 'cpu', 'clock', 'shortcuts', 'tasks', 'actions', 'note', 'launcher', 'focus', 'timer']

    return (
        <div style={{ position: 'relative' }}>
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                    e.stopPropagation()
                    setIsOpen(!isOpen)
                }}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: isOpen ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                    color: 'white',
                    fontSize: 14,
                    fontWeight: '300',
                    marginLeft: 4,
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                }}
                title="Add Widget"
            >
                {isOpen ? '✕' : '+'}
            </motion.button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10, x: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10, x: 20 }}
                        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            position: 'absolute',
                            top: '100%',
                            right: 0,
                            marginTop: 12,
                            background: 'rgba(20, 20, 20, 0.85)',
                            backdropFilter: 'blur(30px) saturate(150%)',
                            borderRadius: 16,
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            padding: 12,
                            width: 260,
                            zIndex: 1000,
                            boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                            display: 'grid',
                            gridTemplateColumns: 'repeat(3, 1fr)',
                            gap: 8
                        }}
                    >
                        <div style={{
                            gridColumn: '1 / -1',
                            fontSize: 10,
                            fontWeight: 700,
                            color: 'rgba(255,255,255,0.4)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            marginBottom: 4,
                            marginLeft: 4
                        }}>
                            Widgets
                        </div>
                        {widgetTypes.map(type => (
                            <motion.button
                                key={type}
                                whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.1)' }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    onToggleWidget(type)
                                }}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 6,
                                    padding: '12px 6px',
                                    borderRadius: 12,
                                    background: isWidgetActive(type) ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                                    border: isWidgetActive(type) ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
                                    color: 'white',
                                    cursor: 'pointer',
                                    position: 'relative',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <span style={{ fontSize: 22 }}>{widgetInfo[type].icon}</span>
                                <span style={{
                                    fontSize: 10,
                                    fontWeight: 500,
                                    opacity: isWidgetActive(type) ? 1 : 0.6,
                                    textAlign: 'center'
                                }}>
                                    {widgetInfo[type].displayName}
                                </span>
                                {isWidgetActive(type) && (
                                    <motion.div
                                        layoutId="active-dot"
                                        style={{
                                            position: 'absolute',
                                            top: 6,
                                            right: 6,
                                            width: 5,
                                            height: 5,
                                            borderRadius: '50%',
                                            background: '#32d74b',
                                            boxShadow: '0 0 8px rgba(50, 215, 75, 0.5)'
                                        }}
                                    />
                                )}
                            </motion.button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
