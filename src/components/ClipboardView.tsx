import { motion, AnimatePresence } from 'framer-motion'
import { useClipboardStore } from '../stores'
import { useState, useEffect } from 'react'

const formatTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000)
    if (seconds < 60) return 'Just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    return new Date(timestamp).toLocaleDateString()
}

export default function ClipboardView() {
    const { history, clearHistory } = useClipboardStore()
    const [copiedId, setCopiedId] = useState<string | null>(null)
    // Force re-render periodically to update relative times
    const [, setTick] = useState(0)

    useEffect(() => {
        const interval = setInterval(() => setTick(t => t + 1), 60000)
        return () => clearInterval(interval)
    }, [])

    const handleCopy = (item: { type: 'text' | 'image', content: string }, id: string) => {
        if (item.type === 'text') {
            navigator.clipboard.writeText(item.content)
        } else {
            try {
                fetch(item.content)
                    .then(res => res.blob())
                    .then(blob => {
                        // Clipboard Item expects specific MIME types
                        navigator.clipboard.write([
                            new ClipboardItem({ [blob.type]: blob })
                        ])
                    })
            } catch (e) {
                console.error("Failed to copy image", e)
            }
        }

        setCopiedId(id)
        setTimeout(() => setCopiedId(null), 1500)
    }

    if (history.length === 0) {
        return (
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: 180,
                opacity: 0.5,
                gap: 12
            }}>
                <span style={{ fontSize: 32 }}>📋</span>
                <span style={{ fontSize: 13, fontWeight: 500 }}>Clipboard is empty</span>
            </div>
        )
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 16 }}>📋</span>
                    <span style={{ fontSize: 15, fontWeight: 600, color: 'white' }}>Clipboard</span>
                </div>
                <button
                    onClick={clearHistory}
                    style={{
                        fontSize: 12,
                        background: 'transparent',
                        border: 'none',
                        color: 'rgba(255,255,255,0.5)',
                        padding: '4px 8px',
                        cursor: 'pointer',
                        fontWeight: 500
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#ff453a'}
                    onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
                >
                    Clear
                </button>
            </div>

            {/* Grid Layout */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 12,
                padding: '4px 4px 16px 4px',
                minHeight: 160,
                // Allow vertical scrolling naturally if needed, though parent usually handles it or expands
            }}>

                {history.map((item) => (
                    <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleCopy(item, item.id)}
                        style={{
                            // flexible sizing handled by grid
                            height: 120, // Slightly shorter for grid balance
                            background: 'rgba(255,255,255,0.08)',
                            borderRadius: 16,
                            padding: 12,
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            position: 'relative',
                            overflow: 'hidden'
                        }}
                    >
                        {/* Icon / Content */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, height: '100%', overflow: 'hidden' }}>
                            <div style={{
                                color: item.type === 'text' ? '#4caf50' : '#2196f3',
                                fontSize: 16,
                                fontWeight: 600
                            }}>
                                {item.type === 'image' ? '🖼️' : '</>'}
                            </div>

                            {item.type === 'image' ? (
                                <div style={{
                                    flex: 1,
                                    borderRadius: 8,
                                    overflow: 'hidden',
                                    background: 'rgba(0,0,0,0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <img
                                        src={item.content}
                                        alt="clip"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                </div>
                            ) : (
                                <div style={{
                                    fontSize: 13,
                                    color: 'rgba(255,255,255,0.9)',
                                    lineHeight: 1.4,
                                    overflow: 'hidden',
                                    display: '-webkit-box',
                                    WebkitLineClamp: 3,
                                    WebkitBoxOrient: 'vertical',
                                    wordBreak: 'break-word'
                                }}>
                                    {item.content}
                                </div>
                            )}
                        </div>

                        {/* Delete Button (Hover) */}
                        <div
                            className="delete-btn"
                            onClick={(e) => {
                                e.stopPropagation()
                                useClipboardStore.getState().removeItem(item.id)
                            }}
                            style={{
                                position: 'absolute',
                                top: 8,
                                right: 8,
                                width: 20,
                                height: 20,
                                borderRadius: '50%',
                                background: 'rgba(255, 69, 58, 0.8)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: 0,
                                transition: 'opacity 0.2s',
                                zIndex: 10
                            }}
                        >
                            <span style={{ fontSize: 10, color: 'white' }}>×</span>
                        </div>
                        <style>{`
                            .delete-btn { opacity: 0; }
                            div:hover > .delete-btn { opacity: 1 !important; }
                        `}</style>

                        {/* Footer: Time */}
                        <div style={{
                            fontSize: 11,
                            color: 'rgba(255,255,255,0.4)',
                            fontWeight: 500,
                            marginTop: 8
                        }}>
                            {formatTimeAgo(item.timestamp)}
                        </div>

                        {/* Copied Overlay */}
                        <AnimatePresence>
                            {copiedId === item.id && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    style={{
                                        position: 'absolute',
                                        inset: 0,
                                        background: 'rgba(10, 132, 255, 0.9)',
                                        borderRadius: 16,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontWeight: 600,
                                        fontSize: 14,
                                        backdropFilter: 'blur(4px)'
                                    }}
                                >
                                    Copied!
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>
                ))}
            </div>
        </div>
    )
}
