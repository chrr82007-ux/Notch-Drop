import { useState } from 'react'
import { useShortcutsStore } from '../../stores'
import { motion, AnimatePresence } from 'framer-motion'

export default function AppLauncherWidget({ size = 'medium' }: { size?: 'small' | 'medium' }) {
    const { shortcuts, addShortcut, removeShortcut } = useShortcutsStore()
    const isSmall = size === 'small'
    const [isNaming, setIsNaming] = useState(false)
    const [pendingPath, setPendingPath] = useState('')
    const [nameInput, setNameInput] = useState('')

    const handleLaunch = (path: string) => {
        window.electronAPI?.openApp(path)
    }

    const handleAdd = async () => {
        if (!window.electronAPI?.selectFile) return
        const path = await window.electronAPI.selectFile()
        if (path) {
            let defaultName = path.split(/[\\/]/).pop() || 'App'
            defaultName = defaultName.replace(/\.(exe|lnk|url|app)$/i, '')
            setPendingPath(path)
            setNameInput(defaultName)
            setIsNaming(true)
        }
    }

    const confirmAdd = async () => {
        if (!nameInput || !pendingPath) return
        let icon: string | undefined
        try {
            const iconResult = await window.electronAPI?.getFileIcon(pendingPath)
            icon = iconResult || undefined
        } catch (e) {
            console.error('Failed to get icon', e)
        }
        addShortcut(nameInput, pendingPath, icon)
        setIsNaming(false)
        setPendingPath('')
        setNameInput('')
    }

    // Grid config
    const maxItems = isSmall ? 4 : 8
    const displayItems = shortcuts.slice(0, maxItems)

    return (
        <div className="widget-card" style={{
            height: '100%',
            padding: isSmall ? 10 : 16,
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            background: 'rgba(255, 255, 255, 0.05)',
        }}>
            <AnimatePresence>
                {isNaming && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        style={{
                            position: 'absolute',
                            inset: 8,
                            zIndex: 100,
                            background: 'rgba(30, 30, 30, 0.95)',
                            backdropFilter: 'blur(20px)',
                            borderRadius: 12,
                            padding: 12,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 8,
                            boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                        }}
                    >
                        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>Name:</span>
                        <input
                            autoFocus
                            value={nameInput}
                            onChange={(e) => setNameInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && confirmAdd()}
                            style={{
                                background: 'rgba(255,255,255,0.1)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                borderRadius: 6,
                                padding: '4px 8px',
                                color: 'white',
                                fontSize: 12,
                                outline: 'none'
                            }}
                        />
                        <div style={{ display: 'flex', gap: 6, marginTop: 'auto' }}>
                            <button onClick={confirmAdd} style={{ flex: 1, background: '#0a84ff', color: 'white', border: 'none', borderRadius: 4, padding: '4px', fontSize: 11 }}>Add</button>
                            <button onClick={() => setIsNaming(false)} style={{ flex: 1, background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', borderRadius: 4, padding: '4px', fontSize: 11 }}>Cancel</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 8,
                flex: 1
            }}>
                {displayItems.map(item => (
                    <LauncherIcon
                        key={item.id}
                        item={item}
                        onClick={() => handleLaunch(item.path)}
                        onRemove={() => removeShortcut(item.id)}
                    />
                ))}

                {shortcuts.length < maxItems && (
                    <button
                        onClick={handleAdd}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            aspectRatio: '1/1',
                            borderRadius: 12,
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px dashed rgba(255, 255, 255, 0.15)',
                            color: 'rgba(255, 255, 255, 0.3)',
                            fontSize: 18,
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
                    >
                        +
                    </button>
                )}
            </div>

            {!isSmall && shortcuts.length === 0 && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', opacity: 0.3, fontSize: 11 }}>
                    Add favorite apps
                </div>
            )}
        </div>
    )
}

function LauncherIcon({ item, onClick, onRemove }: { item: any, onClick: () => void, onRemove: () => void }) {
    const [isHovered, setIsHovered] = useState(false)
    const isImg = item.icon?.startsWith('data:')

    return (
        <motion.div
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={onClick}
            style={{
                position: 'relative',
                aspectRatio: '1/1',
                borderRadius: 12,
                background: 'rgba(255, 255, 255, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                overflow: 'visible'
            }}
        >
            <div style={{ width: '70%', height: '70%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {isImg ? (
                    <img src={item.icon} style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt="" />
                ) : (
                    <span style={{ fontSize: 16 }}>🚀</span>
                )}
            </div>

            <AnimatePresence>
                {isHovered && (
                    <motion.button
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        onClick={(e) => { e.stopPropagation(); onRemove(); }}
                        style={{
                            position: 'absolute',
                            top: -6,
                            right: -6,
                            width: 16,
                            height: 16,
                            borderRadius: '50%',
                            background: '#ff453a',
                            border: 'none',
                            color: 'white',
                            fontSize: 10,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            zIndex: 5
                        }}
                    >
                        ✕
                    </motion.button>
                )}
            </AnimatePresence>

            {isHovered && (
                <div style={{
                    position: 'absolute',
                    bottom: -18,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontSize: 8,
                    color: 'white',
                    whiteSpace: 'nowrap',
                    background: 'black',
                    padding: '2px 4px',
                    borderRadius: 4,
                    zIndex: 10
                }}>
                    {item.name}
                </div>
            )}
        </motion.div>
    )
}
