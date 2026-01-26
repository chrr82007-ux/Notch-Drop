import React, { useState, useEffect, memo } from 'react'
// Stores import removed as no longer needed here

interface CpuWidgetProps {
    size?: 'small' | 'medium' | 'large'
}

export default function CpuWidget({ size = 'medium' }: CpuWidgetProps) {
    const isSmall = size === 'small'
    const [cpuUsage, setCpuUsage] = useState(0.15)
    const [ramUsage, setRamUsage] = useState(0.42)

    useEffect(() => {
        const updateStats = async () => {
            if (window.electronAPI) {
                try {
                    const info = await window.electronAPI.getSystemInfo('cpu')
                    setCpuUsage(info.cpuUsage)
                    setRamUsage(info.memoryUsage)
                } catch { }
            } else {
                // Demo mode - random values
                setCpuUsage(0.1 + Math.random() * 0.3)
                setRamUsage(0.4 + Math.random() * 0.2)
            }
        }

        updateStats()
        const interval = setInterval(updateStats, 5000)
        return () => clearInterval(interval)
    }, [])

    return (
        <div className="widget-card" style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-around',
            height: '100%',
            padding: isSmall ? 10 : 20,
            gap: 0,
            willChange: 'transform',
            transform: 'translateZ(0)'
        }}>
            {/* CPU */}
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
            }}>
                <span style={{
                    fontSize: 10,
                    color: 'rgba(255, 255, 255, 0.5)',
                    textTransform: 'uppercase',
                    fontWeight: 700,
                    letterSpacing: 1,
                }}>
                    CPU
                </span>
                <RingProgress percentage={cpuUsage} color="#3b82f6" size={isSmall ? 48 : 56} />
                <span style={{
                    fontSize: isSmall ? 14 : 20,
                    fontWeight: 600,
                    color: '#ffffff',
                    fontVariantNumeric: 'tabular-nums',
                    marginTop: 2
                }}>
                    {Math.round(cpuUsage * 100)}%
                </span>
            </div>

            {/* Divider */}
            <div style={{
                width: 1,
                height: isSmall ? 40 : 50,
                background: 'rgba(255, 255, 255, 0.1)',
            }} />

            {/* RAM */}
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
            }}>
                <span style={{
                    fontSize: 10,
                    color: 'rgba(255, 255, 255, 0.5)',
                    textTransform: 'uppercase',
                    fontWeight: 700,
                    letterSpacing: 1,
                }}>
                    RAM
                </span>
                <RingProgress percentage={ramUsage} color="#a855f7" size={isSmall ? 48 : 56} />
                <span style={{
                    fontSize: isSmall ? 14 : 20,
                    fontWeight: 600,
                    color: '#ffffff',
                    fontVariantNumeric: 'tabular-nums',
                    marginTop: 2
                }}>
                    {Math.round(ramUsage * 100)}%
                </span>
            </div>
        </div>
    )
}


interface RingProgressProps {
    percentage: number
    color: string
    size?: number
}

const RingProgress = memo(function RingProgress({ percentage, color, size = 40 }: RingProgressProps) {
    const strokeWidth = 5
    const radius = (size - strokeWidth) / 2
    const circumference = 2 * Math.PI * radius
    const offset = circumference - percentage * circumference

    return (
        <svg
            width={size}
            height={size}
            className="progress-ring"
        >
            {/* Background circle */}
            <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="rgba(255, 255, 255, 0.15)"
                strokeWidth={strokeWidth}
                fill="none"
            />
            {/* Progress circle */}
            <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={color}
                strokeWidth={strokeWidth}
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                style={{
                    transition: 'stroke-dashoffset 0.5s ease-out'
                }}
            />
        </svg>
    )
})
