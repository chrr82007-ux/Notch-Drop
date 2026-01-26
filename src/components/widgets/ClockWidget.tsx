import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useThemeStore } from '../../stores'

interface ClockWidgetProps {
    size?: 'small' | 'medium' | 'large'
}

export default function ClockWidget({ size = 'small' }: ClockWidgetProps) {
    const isSmall = size === 'small'
    const [date, setDate] = useState(new Date())
    const theme = useThemeStore(state => state.theme)
    const isFrosted = theme === 'frosted'

    useEffect(() => {
        const interval = setInterval(() => setDate(new Date()), 1000)
        return () => clearInterval(interval)
    }, [])

    const formatTime = (d: Date): string => {
        return d.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        })
    }

    const formatDate = (d: Date): string => {
        return d.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
        })
    }

    return (
        <div className="widget-card" style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            padding: isSmall ? 10 : 24,
            gap: isSmall ? 4 : 0,
        }}>
            {/* Time */}
            <motion.div
                key={formatTime(date)}
                initial={{ opacity: 0.9 }}
                animate={{ opacity: 1 }}
                style={{
                    fontSize: isSmall ? 48 : 52,
                    fontWeight: 200,
                    color: '#ffffff',
                    letterSpacing: -2,
                    lineHeight: 1,
                    textShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                    fontVariantNumeric: 'tabular-nums',
                    marginTop: isSmall ? 8 : 0
                }}
            >
                {formatTime(date)}
            </motion.div>

            {/* Date */}
            <div style={{
                fontSize: isSmall ? 12 : 14,
                fontWeight: 600,
                color: 'rgba(255, 255, 255, 0.7)',
                letterSpacing: 0.5,
                marginTop: 8,
                textTransform: 'uppercase',
                background: isSmall ? 'rgba(255,255,255,0.1)' : 'transparent',
                padding: isSmall ? '4px 10px' : 0,
                borderRadius: isSmall ? 10 : 0,
            }}>
                {formatDate(date)}
            </div>

            {/* Seconds indicator (small dots) - Hide on Small */}
            {!isSmall && (
                <div style={{
                    display: 'flex',
                    gap: 6,
                    marginTop: 16,
                }}>
                    {[0, 1, 2].map(i => (
                        <motion.div
                            key={i}
                            animate={{
                                opacity: (date.getSeconds() % 3) === i ? 1 : 0.3,
                                scale: (date.getSeconds() % 3) === i ? 1.2 : 1,
                            }}
                            transition={{ duration: 0.2 }}
                            style={{
                                width: 6,
                                height: 6,
                                borderRadius: '50%',
                                background: '#ffffff',
                                boxShadow: '0 0 8px rgba(255, 255, 255, 0.5)',
                            }}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}
