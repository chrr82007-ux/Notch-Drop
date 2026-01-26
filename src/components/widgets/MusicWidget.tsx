import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useThemeStore, useMusicStore } from '../../stores'

interface MusicWidgetProps {
    size?: 'small' | 'medium' | 'large'
}



// Clean SF-style icons
const PlayIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ transform: 'translateX(-1px)' }}>
        <path d="M5 3l14 9-14 9V3z" />
    </svg>
)
const PauseIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
)
const PrevIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
    </svg>
)
const NextIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 18l8.5-6L6 6zM16 6h2v12h-2z" />
    </svg>
)

export default function MusicWidget({ size = 'medium' }: MusicWidgetProps) {
    const theme = useThemeStore(state => state.theme)

    // Subscribe to global store
    const {
        isPlaying,
        trackName,
        artistName,
        albumArt,
        position: storedPosition,
        duration
    } = useMusicStore()

    const [isDragging, setIsDragging] = useState(false)
    const [localPosition, setLocalPosition] = useState(storedPosition)

    // Sync local position when store updates (e.g. from backend or new track)
    useEffect(() => {
        if (!isDragging) {
            setLocalPosition(storedPosition)
        }
    }, [storedPosition, isDragging])

    // Smooth interpolation locally so simple updates don't feel jerky
    useEffect(() => {
        if (!isPlaying || isDragging) return

        const interval = setInterval(() => {
            setLocalPosition(p => {
                const next = p + 0.1
                return next > duration ? duration : next
            })
        }, 100)

        return () => clearInterval(interval)
    }, [isPlaying, duration, isDragging])

    // Send commands
    const sendCmd = (cmd: string, val?: any) => {
        if (window.electronAPI && (window.electronAPI as any).sendMediaCommand) {
            (window.electronAPI as any).sendMediaCommand(cmd, val)
        }
    }

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        setLocalPosition(parseFloat(e.target.value))
    }

    const handleSeekCommit = () => {
        setIsDragging(false)
        sendCmd('seek', Math.floor(localPosition * 10000000))
    }

    const isSmall = size === 'small'
    const progress = duration > 0 ? (localPosition / duration) * 100 : 0


    return (
        <div className="widget-card" style={{
            display: 'flex',
            flexDirection: isSmall ? 'column' : 'row',
            gap: isSmall ? 8 : 14,
            height: '100%',
            padding: isSmall ? 12 : 14,
            position: 'relative',
            overflow: 'hidden',
            userSelect: 'none',
        }}>
            {/* Blurred Background */}
            {albumArt && (
                <div style={{
                    position: 'absolute',
                    inset: 0, // Make it cover full bg
                    background: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.8)), url(${albumArt}) center/cover`,
                    opacity: 0.5,
                    zIndex: 0,
                }} />
            )}

            {/* Album Art (Medium/Large only) */}
            {!isSmall && (
                <motion.div
                    layout
                    style={{
                        width: 72,
                        height: 72,
                        borderRadius: 12,
                        background: albumArt
                            ? `url(${albumArt}) center/cover`
                            : 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                        zIndex: 1,
                        flexShrink: 0,
                    }}
                >
                    {!albumArt && <span style={{ fontSize: 24, opacity: 0.5 }}>🎵</span>}
                </motion.div>
            )}

            {/* Info & Controls */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center', // Center vertically
                gap: 2, // Tight gap between main blocks
                minWidth: 0,
                zIndex: 1,
            }}>
                {/* Track Info */}
                <div style={{ marginBottom: 4 }}>
                    <div style={{
                        fontWeight: 700,
                        fontSize: 14,
                        color: '#ffffff',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        textShadow: '0 2px 4px rgba(0, 0, 0, 0.4)',
                    }}>
                        {trackName || 'Not Playing'}
                    </div>
                    <div style={{
                        fontSize: 12,
                        color: 'rgba(255, 255, 255, 0.85)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        fontWeight: 500,
                        textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)',
                    }}>
                        {artistName || 'No media detected'}
                    </div>
                </div>

                {/* Progress Bar */}
                <div style={{ width: '100%', marginTop: 2, marginBottom: 2 }}>
                    <div style={{
                        position: 'relative',
                        height: 4,
                        background: 'rgba(255,255,255,0.2)',
                        borderRadius: 2,
                        overflow: 'hidden'
                    }}>
                        <motion.div
                            style={{
                                height: '100%',
                                background: '#ffffff',
                                borderRadius: 2,
                                boxShadow: '0 0 10px rgba(255, 255, 255, 0.5)',
                            }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.1 }}
                        />
                    </div>
                    <input
                        type="range"
                        min={0}
                        max={duration}
                        step={0.1}
                        value={localPosition}
                        onChange={handleSeek}
                        onMouseDown={() => setIsDragging(true)}
                        onMouseUp={handleSeekCommit}
                        style={{
                            position: 'absolute',
                            marginTop: -10, // Pull up to overlay bar
                            left: 0,
                            right: 0,
                            height: 20,
                            opacity: 0, // Invisible click target
                            cursor: 'pointer',
                            zIndex: 10
                        }}
                    />

                    {/* Time display */}
                    {!isSmall && (
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 9, // Slightly smaller
                            color: 'rgba(255,255,255,0.7)',
                            marginTop: 3,
                            fontWeight: 500,
                            fontVariantNumeric: 'tabular-nums'
                        }}>
                            <span>{formatTime(localPosition)}</span>
                            <span>{formatTime(duration)}</span>
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: 16,
                    marginTop: 4
                }}>
                    <ControlButton onClick={() => sendCmd('prev')} size="small">
                        <PrevIcon />
                    </ControlButton>
                    <ControlButton onClick={() => sendCmd('playpause')} size="large">
                        {isPlaying ? <PauseIcon /> : <PlayIcon />}
                    </ControlButton>
                    <ControlButton onClick={() => sendCmd('next')} size="small">
                        <NextIcon />
                    </ControlButton>
                </div>
            </div>
        </div>
    )
}

function ControlButton({
    children,
    onClick,
    size = 'small'
}: {
    children: React.ReactNode
    onClick: () => void
    size?: 'small' | 'large'
}) {
    const isLarge = size === 'large'
    // Reduced sizes for better fit: Large 40->34, Small 32->26
    const btnSize = isLarge ? 34 : 26

    return (
        <motion.button
            onClick={onClick}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            style={{
                width: btnSize,
                height: btnSize,
                borderRadius: '50%',
                padding: 0,
                background: isLarge
                    ? 'rgba(255,255,255,0.25)'
                    : 'rgba(255,255,255,0.15)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
            }}
        >
            {children}
        </motion.button>
    )
}

function formatTime(s: number) {
    if (isNaN(s)) return "0:00"
    const min = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${min}:${sec.toString().padStart(2, '0')}`
}
