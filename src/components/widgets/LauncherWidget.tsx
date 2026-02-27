import { useState } from 'react'

interface LauncherWidgetProps {
    size?: 'small' | 'medium' | 'large'
}

export default function LauncherWidget({ size = 'medium' }: LauncherWidgetProps) {
    const [query, setQuery] = useState('')
    const isSmall = size === 'small'

    const handleLaunch = (cmd: string) => {
        if (window.electronAPI) {
            // Check if it's a URL or App
            if (cmd.startsWith('http') || cmd.startsWith('www')) {
                window.electronAPI.openExternal(cmd)
            } else {
                // Try to launch as app path or command
                // For now, let's assume it's a shell command if it doesn't look like a path
                window.electronAPI.openApp(cmd)
            }
        }
        setQuery('')
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleLaunch(query)
        }
    }

    // Quick suggestions
    const suggestions = [
        { name: 'Google', icon: '🔍', action: 'https://google.com' },
        { name: 'YouTube', icon: '📺', action: 'https://youtube.com' },
        { name: 'GitHub', icon: '🐙', action: 'https://github.com' },
        { name: 'Notion', icon: '📓', action: 'https://notion.so' },
    ]

    return (
        <div className="widget-card" style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            padding: 16,
            gap: 12,
            justifyContent: 'center'
        }}>
            {/* Search Input */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: 12,
                padding: '0 12px',
                height: 36,
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'rgba(255,255,255,0.8)'
            }}>
                <span style={{ marginRight: 8, opacity: 0.5 }}>🔎</span>
                <input
                    type="text"
                    placeholder={isSmall ? "Launch..." : "Search web or run..."}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'white',
                        fontSize: 13,
                        width: '100%',
                        outline: 'none',
                        fontFamily: 'inherit'
                    }}
                />
            </div>

            {/* Quick Links Grid (Medium/Large only) */}
            {!isSmall && (
                <div style={{
                    display: 'flex',
                    gap: 8,
                    justifyContent: 'space-between'
                }}>
                    {suggestions.map((item) => (
                        <button
                            key={item.name}
                            onClick={() => handleLaunch(item.action)}
                            style={{
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 4,
                                padding: 8,
                                background: 'rgba(255,255,255,0.05)',
                                border: 'none',
                                borderRadius: 10,
                                cursor: 'pointer',
                                transition: 'background 0.2s',
                                color: 'white'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                        >
                            <span style={{ fontSize: 18 }}>{item.icon}</span>
                            <span style={{ fontSize: 10, opacity: 0.7 }}>{item.name}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
