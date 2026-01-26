import { useState, useEffect } from 'react'

interface BatteryIndicatorProps {
    scale?: number
}

export default function BatteryIndicator({ scale = 1 }: BatteryIndicatorProps) {
    const [percentage, setPercentage] = useState(100)
    const [isCharging, setIsCharging] = useState(false)

    useEffect(() => {
        // Try Navigator Battery API first
        const updateFromNavigator = async () => {
            try {
                // @ts-ignore - Battery API not in all TS definitions
                const battery = await navigator.getBattery?.()
                if (battery) {
                    setPercentage(Math.round(battery.level * 100))
                    setIsCharging(battery.charging)

                    battery.addEventListener('levelchange', () => {
                        setPercentage(Math.round(battery.level * 100))
                    })
                    battery.addEventListener('chargingchange', () => {
                        setIsCharging(battery.charging)
                    })
                    return true
                }
            } catch {
                return false
            }
            return false
        }

        // Fall back to Electron API
        const updateFromElectron = async () => {
            if (window.electronAPI) {
                try {
                    const info = await window.electronAPI.getSystemInfo('battery')
                    setPercentage(info.batteryPercent)
                    setIsCharging(info.isCharging)
                } catch { }
            }
        }

        updateFromNavigator().then(success => {
            if (!success) {
                updateFromElectron()
                const interval = setInterval(updateFromElectron, 60000)
                return () => clearInterval(interval)
            }
        })
    }, [])

    const batteryColor = percentage <= 20
        ? '#ff453a'
        : isCharging
            ? '#30d158'
            : '#ffffff'

    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                transform: `scale(${scale})`,
                transformOrigin: 'center right',
            }}
            title={`${percentage}%${isCharging ? ' (Charging)' : ''}`}
        >
            {/* Battery Icon */}
            <div style={{
                position: 'relative',
                width: 25,
                height: 12,
                border: `1px solid ${batteryColor}`,
                borderRadius: 3,
                opacity: 0.8,
            }}>
                {/* Fill */}
                <div style={{
                    position: 'absolute',
                    left: 1,
                    top: 1,
                    bottom: 1,
                    width: `${Math.max(0, percentage - 8)}%`,
                    background: batteryColor,
                    borderRadius: 1,
                    transition: 'width 0.3s ease',
                }} />

                {/* Tip */}
                <div style={{
                    position: 'absolute',
                    right: -3,
                    top: 3,
                    width: 2,
                    height: 5,
                    background: batteryColor,
                    borderRadius: '0 1px 1px 0',
                }} />

                {/* Charging bolt */}
                {isCharging && (
                    <div style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 8,
                    }}>
                        ⚡
                    </div>
                )}
            </div>

            {/* Percentage */}
            <span style={{
                fontSize: 11,
                fontWeight: 500,
                color: 'rgba(255, 255, 255, 0.6)',
                minWidth: 28,
            }}>
                {percentage}%
            </span>
        </div>
    )
}
