import { useEffect } from 'react'
import { useTimerStore } from '../../stores'


interface TimerWidgetProps {
    size?: 'small' | 'medium' | 'large'
}

export default function TimerWidget({ size = 'small' }: TimerWidgetProps) {
    const { timeLeft, isRunning, totalTime, tick, toggle, reset, setTime } = useTimerStore()
    const isSmall = size === 'small'

    useEffect(() => {
        const interval = setInterval(() => {
            tick()
        }, 1000)
        return () => clearInterval(interval)
    }, [tick])

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60)
        const s = seconds % 60
        return `${m}:${s.toString().padStart(2, '0')}`
    }

    const progress = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0
    const radius = isSmall ? 28 : 32
    const circumference = 2 * Math.PI * radius
    const strokeDashoffset = circumference * ((100 - progress) / 100)

    // Preset times in minutes
    const presets = [1, 5, 10, 15, 25, 30]

    return (
        <div className="widget-card" style={{
            display: 'flex',
            flexDirection: isSmall ? 'column' : 'row',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            padding: 0,
            overflow: 'hidden',
            fontFamily: '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
        }}>
            {/* Timer Display Section */}
            <div style={{
                flex: isSmall ? 1 : '0 0 140px',
                width: isSmall ? '100%' : 140,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                position: 'relative',
                borderRight: isSmall ? 'none' : '1px solid rgba(255,255,255,0.05)'
            }}>
                <div style={{ position: 'relative', width: radius * 2 + 8, height: radius * 2 + 8 }}>
                    {/* Background Track */}
                    <svg width="100%" height="100%" style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
                        <circle
                            cx="50%"
                            cy="50%"
                            r={radius}
                            fill="none"
                            stroke="rgba(255,255,255,0.1)"
                            strokeWidth="6"
                            strokeLinecap="round"
                        />
                        {/* Progress Path */}
                        <circle
                            cx="50%"
                            cy="50%"
                            r={radius}
                            fill="none"
                            stroke={timeLeft <= 10 ? '#ff453a' : '#0a84ff'}
                            strokeWidth="6"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            style={{
                                transition: 'stroke-dashoffset 1s linear, stroke 0.3s ease',
                                filter: 'drop-shadow(0 0 4px rgba(10, 132, 255, 0.5))'
                            }}
                        />
                    </svg>

                    {/* Time Center */}
                    <div style={{
                        position: 'absolute',
                        top: 0, left: 0, width: '100%', height: '100%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexDirection: 'column'
                    }}>
                        <span style={{
                            fontSize: isSmall ? 18 : 22,
                            fontWeight: 700,
                            fontVariantNumeric: 'tabular-nums',
                            color: 'white',
                            lineHeight: 1,
                            letterSpacing: -0.5
                        }}>
                            {formatTime(timeLeft)}
                        </span>
                        {!isRunning && timeLeft !== totalTime && (
                            <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.4)', marginTop: 2, fontWeight: 600 }}>PAUSED</span>
                        )}
                    </div>
                </div>

                {/* Main Controls (Play/Pause) positioned under circle for Small */}
                {isSmall && (
                    <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                        <button
                            onClick={toggle}
                            style={{
                                width: 32, height: 32, borderRadius: 10, border: 'none',
                                background: isRunning ? 'rgba(255, 69, 58, 0.2)' : 'rgba(10, 132, 255, 0.2)',
                                color: isRunning ? '#ff453a' : '#0a84ff',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                            }}
                        >
                            {isRunning ? '⏸' : '▶'}
                        </button>
                        <button
                            onClick={() => reset()}
                            style={{
                                width: 32, height: 32, borderRadius: 10, border: 'none',
                                background: 'rgba(255,255,255,0.1)', color: 'white',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                            }}
                        >
                            ↺
                        </button>
                    </div>
                )}
            </div>

            {/* Right Side Controls (For Medium/Large) */}
            {!isSmall && (
                <div style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '12px 16px 12px 0',
                    gap: 12,
                    height: '100%',
                    justifyContent: 'center'
                }}>
                    {/* Presets Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: 6,
                        width: '100%'
                    }}>
                        {presets.map(min => (
                            <button
                                key={min}
                                onClick={() => setTime(min * 60)}
                                style={{
                                    background: totalTime === min * 60 ? 'rgba(10, 132, 255, 0.2)' : 'rgba(255,255,255,0.05)',
                                    border: totalTime === min * 60 ? '1px solid rgba(10, 132, 255, 0.5)' : '1px solid transparent',
                                    color: totalTime === min * 60 ? '#0a84ff' : 'rgba(255,255,255,0.6)',
                                    borderRadius: 8,
                                    padding: '6px 0',
                                    fontSize: 11,
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {min}m
                            </button>
                        ))}
                    </div>

                    {/* Action Bar */}
                    <div style={{ display: 'flex', gap: 8, width: '100%' }}>
                        <button
                            onClick={toggle}
                            style={{
                                flex: 2,
                                height: 32,
                                borderRadius: 8,
                                border: 'none',
                                background: isRunning ? '#ff453a' : '#0a84ff',
                                color: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 6,
                                cursor: 'pointer',
                                fontSize: 12,
                                fontWeight: 600,
                                boxShadow: isRunning ? '0 2px 8px rgba(255, 69, 58, 0.4)' : '0 2px 8px rgba(10, 132, 255, 0.4)'
                            }}
                        >
                            <span>{isRunning ? 'Pause' : 'Start'}</span>
                            {/* ^ Typo fix: "Scan" -> "Stop" or "Pause"? Usually Pause. "Scan" is weird. Let's start with Pause */}
                            <span style={{ fontSize: 10 }}>{isRunning ? '⏸' : '▶'}</span>
                        </button>
                        <button
                            onClick={() => reset()}
                            style={{
                                flex: 1,
                                height: 32,
                                borderRadius: 8,
                                border: 'none',
                                background: 'rgba(255,255,255,0.1)',
                                color: 'rgba(255,255,255,0.8)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                fontSize: 14
                            }}
                        >
                            ↺
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
