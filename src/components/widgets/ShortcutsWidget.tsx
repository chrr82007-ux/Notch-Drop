import { useState } from 'react'
import { useShortcutsStore } from '../../stores'

interface ShortcutsWidgetProps {
    size?: 'small' | 'medium' | 'large'
}

export default function ShortcutsWidget({ size = 'medium' }: ShortcutsWidgetProps) {
    const { shortcuts, addShortcut, removeShortcut } = useShortcutsStore()
    const isSmall = size === 'small'

    // Modal state for naming
    const [isNaming, setIsNaming] = useState(false)
    const [pendingPath, setPendingPath] = useState<string>('')
    const [nameInput, setNameInput] = useState('')

    const handleOpenApp = (path: string) => {
        if (window.electronAPI) {
            window.electronAPI.openApp(path)
        }
    }

    const handleAdd = async () => {
        try {
            if (window.electronAPI && window.electronAPI.selectFile) {
                const path = await window.electronAPI.selectFile()
                if (path) {
                    // Clean name: remove extensions
                    let defaultName = path.split('\\').pop() || 'App'
                    defaultName = defaultName.replace(/\.(exe|lnk|url)$/i, '')
                    setPendingPath(path)
                    setNameInput(defaultName)
                    setIsNaming(true)
                }
            } else {
                console.warn('API not ready')
            }
        } catch (e) {
            console.error('Add shortcut error:', e)
        }
    }

    const confirmAdd = async () => {
        if (nameInput && pendingPath) {
            let icon: string | undefined
            if (window.electronAPI && window.electronAPI.getFileIcon) {
                try {
                    const iconData = await window.electronAPI.getFileIcon(pendingPath)
                    if (iconData) icon = iconData
                } catch (e) {
                    console.error('Failed to get icon', e)
                }
            }

            addShortcut(nameInput, pendingPath, icon)
            setIsNaming(false)
            setPendingPath('')
            setNameInput('')
        }
    }

    return (
        <div className="widget-card" style={{
            position: 'relative',
            height: '100%',
            padding: isSmall ? 10 : 16,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
        }}>
            {/* Naming Modal Overlay */}
            {isNaming && (
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 20,
                    background: 'rgba(0,0,0,0.8)',
                    borderRadius: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 12,
                    gap: 8
                }} onClick={(e) => e.stopPropagation()}>
                    <span style={{ fontSize: 12, color: '#ccc' }}>Name this shortcut:</span>
                    <input
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        autoFocus
                        onKeyDown={(e) => {
                            e.stopPropagation() // Prevent dnd interference
                            if (e.key === 'Enter') confirmAdd()
                            if (e.key === 'Escape') setIsNaming(false)
                        }}
                        style={{
                            width: '100%',
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            borderRadius: 6,
                            padding: '4px 8px',
                            color: 'white',
                            fontSize: 12,
                            outline: 'none'
                        }}
                    />
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button
                            onClick={confirmAdd}
                            style={{
                                background: '#3b82f6', color: 'white', border: 'none', borderRadius: 4,
                                padding: '4px 8px', fontSize: 11, cursor: 'pointer'
                            }}
                        >
                            Add
                        </button>
                        <button
                            onClick={() => setIsNaming(false)}
                            style={{
                                background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', borderRadius: 4,
                                padding: '4px 8px', fontSize: 11, cursor: 'pointer'
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Add Button Top Right */}
            <button
                onClick={handleAdd}
                style={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    background: 'rgba(255,255,255,0.1)',
                    border: 'none',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    fontSize: 14,
                    zIndex: 10
                }}
            >
                +
            </button>

            {shortcuts.length === 0 ? (
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    opacity: 0.5,
                    fontSize: 12
                }}>
                    <span>No shortcuts</span>
                    <span style={{ fontSize: 10 }}>Click + to add</span>
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: isSmall ? '1fr 1fr' : 'repeat(3, 1fr)',
                    gridTemplateRows: isSmall ? 'repeat(2, 1fr)' : 'auto',
                    gap: isSmall ? 8 : 12,
                    alignContent: 'center'
                }}>
                    {shortcuts.map(shortcut => (
                        <ShortcutButton
                            key={shortcut.id}
                            icon={shortcut.icon || '🔗'}
                            label={shortcut.name}
                            onClick={() => handleOpenApp(shortcut.path)}
                            onRemove={(e) => {
                                e.stopPropagation();
                                removeShortcut(shortcut.id);
                            }}
                            mini={isSmall}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

interface ShortcutButtonProps {
    icon: string
    label: string
    onClick: () => void
    onRemove: (e: React.MouseEvent) => void
    mini?: boolean
}

function ShortcutButton({ icon, label, onClick, onRemove, mini }: ShortcutButtonProps) {
    const [isHovered, setIsHovered] = useState(false)
    const isImage = icon.startsWith('data:') || icon.startsWith('http')

    return (
        <div
            onClick={onClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
                position: 'relative', // For absolute remove button
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: mini ? 2 : 6,
                padding: mini ? 4 : 8,
                background: isHovered ? 'rgba(255,255,255,0.1)' : 'transparent',
                borderRadius: 12,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
            }}
        >
            {isHovered && (
                <button
                    onClick={onRemove}
                    style={{
                        position: 'absolute',
                        top: -4,
                        right: -4,
                        width: 16,
                        height: 16,
                        borderRadius: 8,
                        background: 'red',
                        color: 'white',
                        border: 'none',
                        fontSize: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        zIndex: 5
                    }}
                >
                    ✕
                </button>
            )}

            <div style={{
                width: mini ? 32 : 40,
                height: mini ? 32 : 40,
                borderRadius: mini ? 10 : 14,
                background: 'rgba(255, 255, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: mini ? 16 : 20,
                overflow: 'hidden' // Crop image
            }}>
                {isImage ? (
                    <img src={icon} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                ) : (
                    icon
                )}
            </div>

            <span style={{
                fontSize: 10,
                fontWeight: 500,
                color: isHovered ? '#ffffff' : 'rgba(255, 255, 255, 0.6)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%',
                textAlign: 'center'
            }}>
                {label}
            </span>
        </div>
    )
}
