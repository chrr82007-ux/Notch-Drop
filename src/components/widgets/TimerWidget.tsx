import { useEffect } from 'react'
import { useTimerStore } from '../../stores'

export default function TimerWidget({ size = 'small' }: { size?: 'small' | 'medium' }) {
    const { timeLeft, isRunning, totalTime, tick, toggle, reset, setTime } = useTimerStore()
    const isSmall = size === 'small'

    useEffect(() => {
        let timer: any
        if (isRunning && timeLeft > 0) {
            timer = setInterval(tick, 1000)
        }
        return () => clearInterval(timer)
    }, [isRunning, timeLeft, tick])

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const progress = (timeLeft / (totalTime || 1)) * 100

    return (
        <div
            className="widget-card"
            style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                padding: isSmall ? 8 : 16,
                gap: 8,
                position: 'relative',
                background: 'rgba(255, 255, 255, 0.05)',
                cursor: 'default'
            }}
        >
            {/* Background Circle */}
            <div style={{
                position: 'absolute',
                width: isSmall ? 80 : 100,
                height: isSmall ? 80 : 100,
                borderRadius: '50%',
                border: '4px solid rgba(255,255,255,0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}>
                {/* Progress SVG */}
                <svg style={{ position: 'absolute', transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
                    <circle
                        cx={isSmall ? 40 : 50}
                        cy={isSmall ? 40 : 50}
                        r={isSmall ? 36 : 46}
                        fill="none"
                        stroke="#0a84ff"
                        strokeWidth="4"
                        strokeDasharray={isSmall ? 226 : 289}
                        strokeDashoffset={isSmall ? (226 - (226 * progress) / 100) : (289 - (289 * progress) / 100)}
                        strokeLinecap="round"
                        style={{ transition: 'stroke-dashoffset 1s linear' }}
                    />
                </svg>

                <div style={{
                    fontSize: isSmall ? 18 : 24,
                    fontWeight: 700,
                    fontFamily: 'monospace',
                    color: 'white',
                    zIndex: 2
                }}>
                    {formatTime(timeLeft)}
                </div>
            </div>

            <div style={{
                marginTop: isSmall ? 90 : 110,
                display: 'flex',
                gap: 8,
                zIndex: 3
            }}>
                <button
                    onClick={toggle}
                    style={{
                        background: isRunning ? 'rgba(255,59,48,0.2)' : 'rgba(50,215,75,0.2)',
                        color: isRunning ? '#ff3b30' : '#32d74b',
                        border: 'none',
                        borderRadius: 8,
                        padding: '4px 12px',
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}
                >
                    {isRunning ? 'Pause' : 'Start'}
                </button>
                <button
                    onClick={() => reset()}
                    style={{
                        background: 'rgba(255,255,255,0.1)',
                        color: 'white',
                        border: 'none',
                        borderRadius: 8,
                        padding: '4px 8px',
                        fontSize: 11,
                        cursor: 'pointer'
                    }}
                >
                    Reset
                </button>
            </div>

            {/* Fast preset buttons if medium */}
            {!isSmall && (
                <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                    {[1, 5, 10].map(m => (
                        <button
                            key={m}
                            onClick={() => setTime(m * 60)}
                            style={{
                                background: 'transparent',
                                border: '1px solid rgba(255,255,255,0.1)',
                                color: 'rgba(255,255,255,0.5)',
                                borderRadius: 4,
                                padding: '2px 4px',
                                fontSize: 9,
                                cursor: 'pointer'
                            }}
                        >
                            {m}m
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
