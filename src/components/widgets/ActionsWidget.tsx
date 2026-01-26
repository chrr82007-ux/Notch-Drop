import { useState } from 'react'
import { useActionsStore } from '../../stores'

interface ActionsWidgetProps {
    size?: 'small' | 'medium' | 'large'
}

const COLORS = ['#ff453a', '#ff9f0a', '#ffd60a', '#32d74b', '#64d2ff', '#0a84ff', '#bf5af2', '#ff375f']

export default function ActionsWidget({ size = 'medium' }: ActionsWidgetProps) {
    const isSmall = size === 'small'

    const { actions, addAction, removeAction } = useActionsStore()

    // Modal State
    const [isAdding, setIsAdding] = useState(false)
    const [name, setName] = useState('')
    const [hotkey, setHotkey] = useState('')
    const [displayHotkey, setDisplayHotkey] = useState('')
    const [selectedColor, setSelectedColor] = useState(COLORS[5])
    const [hasWinKey, setHasWinKey] = useState(false)

    const handleExecute = (keys: string) => {
        if (window.electronAPI) {
            window.electronAPI.triggerHotkey(keys)
        }
    }

    const startRecording = (e: React.KeyboardEvent) => {
        e.preventDefault()
        e.stopPropagation()

        let keys = ''
        let display = ''

        // Modifiers
        if (e.ctrlKey) { keys += '^'; display += 'Ctrl + ' }
        if (e.altKey) { keys += '%'; display += 'Alt + ' }
        if (e.shiftKey) { keys += '+'; display += 'Shift + ' }

        // Key
        const key = e.key.toUpperCase()
        if (key !== 'CONTROL' && key !== 'ALT' && key !== 'SHIFT') {
            if (key.length === 1) {
                keys += key.toLowerCase()
                display += key
            } else {
                // Handle special keys mapping roughly
                const map: Record<string, string> = {
                    'ENTER': '{ENTER}', 'TAB': '{TAB}', 'ESCAPE': '{ESC}',
                    'BACKSPACE': '{BS}', 'DELETE': '{DEL}', 'UP': '{UP}',
                    'DOWN': '{DOWN}', 'LEFT': '{LEFT}', 'RIGHT': '{RIGHT}',
                    'F1': '{F1}', 'F2': '{F2}', 'F3': '{F3}', 'F4': '{F4}',
                    'F5': '{F5}', 'F6': '{F6}', 'F7': '{F7}', 'F8': '{F8}',
                    'F9': '{F9}', 'F10': '{F10}', 'F11': '{F11}', 'F12': '{F12}'
                }
                if (map[key]) {
                    keys += map[key]
                    display += key
                }
            }
        }

        setHotkey(keys)
        setDisplayHotkey(display)
    }

    const handleSave = () => {
        if (name && hotkey) {
            const finalHotkey = hasWinKey ? `Win+${hotkey}` : hotkey
            addAction(name, finalHotkey, selectedColor)
            setIsAdding(false)
            setName('')
            setHotkey('')
            setDisplayHotkey('')
            setHasWinKey(false)
        }
    }

    return (
        <div className="widget-card" style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column', // Changed to column for add button placement
            height: '100%',
            padding: isSmall ? 10 : 16,
            justifyContent: 'center'
        }}>
            {/* Add Button */}
            <button
                onClick={() => setIsAdding(true)}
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

            {/* Modal */}
            {isAdding && (
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 50,
                    background: '#1a1a1a',
                    display: 'flex',
                    flexDirection: 'column',
                    padding: 8,
                    gap: 6,
                    borderRadius: 20,
                    overflow: 'hidden'
                }} onClick={e => e.stopPropagation()}>
                    <input
                        placeholder="Name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        style={{
                            background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 4,
                            padding: '2px 8px', color: 'white', fontSize: 11, outline: 'none',
                            width: '100%', boxSizing: 'border-box', height: 24
                        }}
                    />

                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <input
                            placeholder="Hotkey"
                            value={displayHotkey}
                            onKeyDown={startRecording}
                            readOnly
                            style={{
                                flex: 1,
                                background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 4,
                                padding: '2px 8px', color: '#32d74b', fontSize: 11, outline: 'none', cursor: 'pointer',
                                height: 24
                            }}
                        />
                        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#ccc', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                            <input
                                type="checkbox"
                                checked={hasWinKey}
                                onChange={(e) => setHasWinKey(e.target.checked)}
                            />
                            Win
                        </label>
                    </div>

                    <div style={{ display: 'flex', gap: 4, justifyContent: 'center', margin: 'auto 0' }}>
                        {COLORS.map(c => (
                            <div
                                key={c}
                                onClick={() => setSelectedColor(c)}
                                style={{
                                    width: 12, height: 12, borderRadius: 6, background: c,
                                    border: selectedColor === c ? '2px solid white' : 'none',
                                    cursor: 'pointer',
                                    flexShrink: 0
                                }}
                            />
                        ))}
                    </div>

                    <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={handleSave} style={{ flex: 1, background: '#0a84ff', border: 'none', borderRadius: 4, padding: '4px 0', color: 'white', cursor: 'pointer', fontSize: 11 }}>Add</button>
                        <button onClick={() => setIsAdding(false)} style={{ flex: 1, background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 4, padding: '4px 0', color: 'white', cursor: 'pointer', fontSize: 11 }}>Cancel</button>
                    </div>
                </div>
            )}

            {/* List */}
            {actions.length === 0 ? (
                <div style={{ textAlign: 'center', opacity: 0.5, fontSize: 12, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span>No actions</span>
                    <span style={{ fontSize: 10 }}>Click + to add hotkeys</span>
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: isSmall ? '1fr 1fr' : 'repeat(3, 1fr)',
                    gap: isSmall ? 8 : 12,
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%'
                }}>
                    {actions.map(action => (
                        <ActionButton
                            key={action.id}
                            label={action.name}
                            color={action.color}
                            onClick={() => handleExecute(action.hotkey)}
                            onRemove={() => removeAction(action.id)}
                            mini={isSmall}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}


interface ActionButtonProps {
    label: string
    color: string
    onClick: () => void
    onRemove: () => void
    mini?: boolean
}

function ActionButton({ label, color, onClick, onRemove, mini }: ActionButtonProps) {
    const [isHovered, setIsHovered] = useState(false)

    return (
        <div
            onClick={onClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: isHovered ? `${color}33` : `${color}15`,
                border: `1px solid ${isHovered ? color : `${color}33`}`,
                borderRadius: 12,
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                height: mini ? 32 : 40,
                width: '100%'
            }}
        >
            {isHovered && (
                <button
                    onClick={(e) => { e.stopPropagation(); onRemove(); }}
                    style={{
                        position: 'absolute', top: -6, right: -6, width: 16, height: 16,
                        borderRadius: 8, background: 'red', color: 'white', border: 'none',
                        fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', zIndex: 5
                    }}
                >
                    ✕
                </button>
            )}

            <span style={{
                fontSize: 11,
                fontWeight: 600,
                color: isHovered ? 'white' : color,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '90%'
            }}>
                {label}
            </span>
        </div>
    )
}

