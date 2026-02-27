import { usePomodoroStore, useThemeStore } from '../../stores'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

export default function FocusWidget({ size = 'medium' }: { size?: 'small' | 'medium' | 'large' }) {
    const { timeLeft, isRunning, mode, toggle, reset, setMode, config } = usePomodoroStore()
    const { toggleSettings, setSettingsTab } = useThemeStore()
    const isSmall = size === 'small'
    const [isHovered, setIsHovered] = useState(false)

    // Progress calculation
    const totalTime = config[mode]
    const progress = Math.max(0, 1 - (timeLeft / totalTime))

    // Theme Colors
    const colors = {
        work: { primary: '#ff453a', glow: 'rgba(255, 69, 58, 0.5)', bg: 'rgba(255, 69, 58, 0.15)' },
        break: { primary: '#32d74b', glow: 'rgba(50, 215, 75, 0.5)', bg: 'rgba(50, 215, 75, 0.15)' }
    }
    const currentTheme = colors[mode]

    return (
        <div
            className="widget-card"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
                height: '100%',
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                overflow: 'hidden',
                background: 'rgba(20, 20, 25, 0.6)'
            }}
        >
            {/* Ambient Background Glow */}
            <motion.div
                animate={{
                    opacity: isRunning ? [0.1, 0.2, 0.1] : 0.1,
                    scale: isRunning ? [1, 1.2, 1] : 1
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                style={{
                    position: 'absolute',
                    inset: -50,
                    background: `radial-gradient(circle at center, ${currentTheme.bg} 0%, transparent 60%)`,
                    pointerEvents: 'none',
                    filter: 'blur(30px)',
                    zIndex: 0
                }}
            />

            {isSmall ? (
                // --- COMPACT VIEW ---
                <div onClick={toggle} style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2 }}>
                    <div style={{ position: 'relative', width: 56, height: 56 }}>
                        <svg width="56" height="56" viewBox="0 0 56 56" style={{ transform: 'rotate(-90deg)' }}>
                            {/* Track */}
                            <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                            {/* Progress */}
                            <motion.circle
                                cx="28" cy="28" r="24"
                                fill="none"
                                stroke={currentTheme.primary}
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeDasharray={150}
                                strokeDashoffset={150 * (1 - progress)}
                                initial={false}
                                animate={{ strokeDashoffset: 150 * (1 - progress) }}
                                style={{ filter: `drop-shadow(0 0 4px ${currentTheme.primary})` }}
                            />
                        </svg>

                        {/* Center Icon/Time */}
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <AnimatePresence mode="wait">
                                {isHovered ? (
                                    <motion.div
                                        key="icon"
                                        initial={{ opacity: 0, scale: 0.5 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.5 }}
                                        style={{ color: 'white', fontSize: 20 }}
                                    >
                                        {isRunning ? '⏸' : '▶'}
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="time"
                                        initial={{ opacity: 0, scale: 0.5 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.5 }}
                                        style={{
                                            fontSize: 13,
                                            fontWeight: 700,
                                            fontVariantNumeric: 'tabular-nums',
                                            color: 'rgba(255,255,255,0.9)'
                                        }}
                                    >
                                        {Math.ceil(timeLeft / 60)}m
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            ) : (
                // --- FULL VIEW ---
                <div style={{
                    width: '100%', height: '100%',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    position: 'relative'
                }}>

                    {/* Top Row: Mode Label & Settings */}
                    <div style={{
                        position: 'absolute', top: 12, left: 16, right: 12,
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        zIndex: 10
                    }}>
                        <button
                            onClick={() => {
                                const nextMode = mode === 'work' ? 'break' : 'work'
                                setMode(nextMode)
                            }}
                            className="mode-toggle-btn"
                            title="Click to switch mode"
                            style={{
                                background: 'transparent',
                                border: 'none',
                                padding: 0,
                                fontSize: 11, fontWeight: 700,
                                color: currentTheme.primary,
                                textTransform: 'uppercase',
                                letterSpacing: 1,
                                opacity: 0.9,
                                cursor: 'pointer',
                                textAlign: 'left'
                            }}
                        >
                            {mode === 'break' ? 'Break' : 'Focus'}
                        </button>

                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setSettingsTab('general');
                                toggleSettings(true);
                            }}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'rgba(255,255,255,0.4)',
                                cursor: 'pointer',
                                padding: 4,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'color 0.2s',
                                zIndex: 20
                            }}
                            className="settings-btn"
                            title="Timer Settings"
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="3"></circle>
                                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                            </svg>
                        </button>
                    </div>

                    {/* Timer Circle - Slightly higher to compensate for bottom text */}
                    <div style={{ position: 'relative', width: 140, height: 140, zIndex: 5, marginTop: -4 }}>
                        <svg width="140" height="140" viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)' }}>
                            <defs>
                                <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                                    <feGaussianBlur stdDeviation="6" result="coloredBlur" />
                                    <feMerge>
                                        <feMergeNode in="coloredBlur" />
                                        <feMergeNode in="SourceGraphic" />
                                    </feMerge>
                                </filter>
                            </defs>

                            {/* Track */}
                            <circle cx="70" cy="70" r="62" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="2" />

                            {/* Progress Ring */}
                            <motion.circle
                                cx="70" cy="70" r="62"
                                fill="none"
                                stroke={currentTheme.primary}
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeDasharray={390}
                                strokeDashoffset={390 * (1 - progress)}
                                initial={false}
                                animate={{ strokeDashoffset: 390 * (1 - progress) }}
                                transition={{ type: 'spring', stiffness: 50, damping: 20 }}
                                filter="url(#glow)"
                                style={{ opacity: isRunning || isHovered ? 1 : 0.6 }}
                            />
                        </svg>

                        {/* Time & Controls Centered */}
                        <div style={{
                            position: 'absolute', inset: 0,
                            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <motion.span
                                key={timeLeft}
                                initial={{ scale: 0.98, opacity: 0.8 }}
                                animate={{ scale: 1, opacity: 1 }}
                                style={{
                                    fontSize: 42,
                                    fontWeight: 800,
                                    fontVariantNumeric: 'tabular-nums',
                                    letterSpacing: -1,
                                    color: 'white',
                                    marginBottom: 8
                                }}
                            >
                                {formatTime(timeLeft)}
                            </motion.span>

                            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                                <button
                                    onClick={toggle}
                                    style={{
                                        width: 32,
                                        height: 32,
                                        borderRadius: '50%',
                                        background: isRunning ? 'white' : 'rgba(255,255,255,0.1)',
                                        border: 'none',
                                        color: isRunning ? 'black' : 'white',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: 14,
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                    }}
                                    className="hover-scale"
                                >
                                    {isRunning ? '⏸' : '▶'}
                                </button>
                                <button
                                    onClick={reset}
                                    style={{
                                        width: 32,
                                        height: 32,
                                        borderRadius: '50%',
                                        background: 'transparent',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        color: 'rgba(255,255,255,0.5)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: 14,
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                    className="hover-scale"
                                >
                                    ↺
                                </button>
                            </div>
                        </div>
                    </div>

                    <style>{`
                        .hover-scale:hover { transform: scale(1.1); }
                        .hover-scale:active { transform: scale(0.95); }
                        .settings-btn:hover { color: white !important; }
                    `}</style>
                </div>
            )}
        </div>
    )
}
