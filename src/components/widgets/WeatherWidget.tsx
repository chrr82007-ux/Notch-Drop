import { useState, useEffect } from 'react'

interface WeatherData {
    temp: number
    condition: string
    icon: string
    high: number
    low: number
}

interface WeatherWidgetProps {
    size?: 'small' | 'medium' | 'large'
}

export default function WeatherWidget({ size = 'small' }: WeatherWidgetProps) {
    const isSmall = size === 'small'
    const [weather, setWeather] = useState<WeatherData>({
        temp: 22,
        condition: 'Partly Cloudy',
        icon: '⛅',
        high: 26,
        low: 18,
    })

    useEffect(() => {
        // Simulated weather - could integrate with real API (temperatures in Celsius)
        const conditions: WeatherData[] = [
            { temp: 22, condition: 'Partly Cloudy', icon: '⛅', high: 26, low: 18 },
            { temp: 20, condition: 'Sunny', icon: '☀️', high: 24, low: 17 },
            { temp: 13, condition: 'Rainy', icon: '🌧️', high: 16, low: 10 },
        ]
        setWeather(conditions[Math.floor(Math.random() * conditions.length)])
    }, [])

    return (
        <div className="widget-card" style={{
            display: 'flex',
            flexDirection: isSmall ? 'column' : 'row',
            alignItems: 'center',
            justifyContent: isSmall ? 'center' : 'space-between',
            height: '100%',
            padding: isSmall ? 16 : 20,
            gap: isSmall ? 8 : 16,
        }}>
            {/* Icon & Temp */}
            <div style={{
                display: 'flex',
                flexDirection: isSmall ? 'column' : 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: isSmall ? 4 : 12,
            }}>
                <span style={{
                    fontSize: isSmall ? 42 : 38,
                    filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.2))',
                    lineHeight: 1,
                    transform: isSmall ? 'translateY(-2px)' : 'none'
                }}>
                    {weather.icon}
                </span>
                <div style={{
                    fontSize: isSmall ? 38 : 42,
                    fontWeight: 300,
                    color: '#ffffff',
                    lineHeight: 1,
                    textShadow: '0 2px 10px rgba(0, 0, 0, 0.3)',
                    letterSpacing: '-1px'
                }}>
                    {weather.temp}°
                </div>
            </div>

            {/* Condition & High/Low (Large only) */}
            {!isSmall && (
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: 3,
                }}>
                    <div style={{
                        fontSize: 14,
                        color: '#ffffff',
                        fontWeight: 600,
                        textShadow: '0 1px 2px rgba(0,0,0,0.2)'
                    }}>
                        {weather.condition}
                    </div>
                    <div style={{
                        fontSize: 12,
                        color: 'rgba(255, 255, 255, 0.6)',
                        fontWeight: 500,
                        background: 'rgba(255,255,255,0.1)',
                        padding: '2px 8px',
                        borderRadius: 8,
                    }}>
                        H:{weather.high}° L:{weather.low}°
                    </div>
                </div>
            )}
        </div>
    )
}
