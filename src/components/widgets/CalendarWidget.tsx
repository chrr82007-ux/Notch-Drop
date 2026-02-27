import { useState, useEffect } from 'react'

interface CalendarWidgetProps {
    size?: 'small' | 'medium' | 'large'
}

interface WeatherData {
    temp: number
    condition: string
    icon: string
    high: number
    low: number
}

export default function CalendarWidget({ size = 'small' }: CalendarWidgetProps) {
    const [currentDate, setCurrentDate] = useState(new Date())
    const isSmall = size === 'small'

    // Weather State
    const [weather, setWeather] = useState<WeatherData>({
        temp: 22,
        condition: 'Partly Cloudy',
        icon: '⛅',
        high: 26,
        low: 18,
    })

    useEffect(() => {
        // Time Timer
        const interval = setInterval(() => {
            setCurrentDate(new Date())
        }, 60000)

        // Weather Simulation (matching WeatherWidget logic)
        const loadWeather = () => {
            const conditions: WeatherData[] = [
                { temp: 22, condition: 'Partly Cloudy', icon: '⛅', high: 26, low: 18 },
                { temp: 20, condition: 'Sunny', icon: '☀️', high: 24, low: 17 },
                { temp: 13, condition: 'Rainy', icon: '🌧️', high: 16, low: 10 },
                { temp: 28, condition: 'Clear', icon: '☀️', high: 30, low: 22 },
                { temp: 18, condition: 'Overcast', icon: '☁️', high: 20, low: 15 },
            ]
            setWeather(conditions[Math.floor(Math.random() * conditions.length)])
        }

        loadWeather() // Initial load
        const weatherInterval = setInterval(loadWeather, 300000) // Update every 5 mins

        return () => {
            clearInterval(interval)
            clearInterval(weatherInterval)
        }
    }, [])

    const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' })
    const dayShort = currentDate.toLocaleDateString('en-US', { weekday: 'short' })
    const monthName = currentDate.toLocaleDateString('en-US', { month: 'short' })
    const dayNumber = currentDate.getDate()

    return (
        <div className="widget-card" style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            padding: 0, // Zero padding to handle split layout better
            color: 'white',
            fontFamily: '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            overflow: 'hidden',
            position: 'relative'
        }}>
            {isSmall ? (
                // Small Layout: Focused Date View (with padding applied internally)
                <div style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                    padding: 16
                }}>
                    <span style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: '#ff453a',
                        textTransform: 'uppercase',
                        letterSpacing: 1,
                    }}>
                        {dayShort}
                    </span>
                    <span style={{
                        fontSize: 52,
                        fontWeight: 300,
                        lineHeight: 1,
                        letterSpacing: -2,
                    }}>
                        {dayNumber}
                    </span>
                    <span style={{
                        marginTop: 4,
                        fontSize: 13,
                        fontWeight: 500,
                        color: 'rgba(255, 255, 255, 0.5)',
                        textTransform: 'uppercase',
                        letterSpacing: 0.5,
                    }}>
                        {monthName}
                    </span>
                </div>
            ) : (
                // Medium/Large Layout: Split View (Date | Weather)
                <div style={{ display: 'flex', flexDirection: 'row', height: '100%', width: '100%' }}>

                    {/* Left: Date Section */}
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRight: '1px solid rgba(255, 255, 255, 0.1)',
                        position: 'relative',
                        background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.02) 100%)'
                    }}>
                        <span style={{
                            fontSize: 12,
                            fontWeight: 800,
                            color: '#ff453a',
                            textTransform: 'uppercase',
                            letterSpacing: 1.5,
                            marginBottom: 8
                        }}>
                            {monthName}
                        </span>
                        <span style={{
                            fontSize: 48,
                            fontWeight: 300,
                            lineHeight: 1,
                            letterSpacing: -2,
                            textShadow: '0 4px 12px rgba(0,0,0,0.3)',
                            marginBottom: 2
                        }}>
                            {dayNumber}
                        </span>
                        <span style={{
                            fontSize: 13,
                            fontWeight: 500,
                            color: 'rgba(255, 255, 255, 0.5)',
                            marginTop: 4
                        }}>
                            {dayName}
                        </span>
                    </div>

                    {/* Right: Weather Section */}
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 2
                    }}>
                        {/* Icon & Temp Row */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 12,
                            marginBottom: 4
                        }}>
                            <span style={{
                                fontSize: 32,
                                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))'
                            }}>
                                {weather.icon}
                            </span>
                            <span style={{
                                fontSize: 36,
                                fontWeight: 300,
                                letterSpacing: -1,
                                textShadow: '0 2px 8px rgba(0,0,0,0.3)'
                            }}>
                                {weather.temp}°
                            </span>
                        </div>

                        {/* Condition Text */}
                        <div style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: 'rgba(255, 255, 255, 0.9)',
                            letterSpacing: 0.5
                        }}>
                            {weather.condition}
                        </div>

                        {/* High/Low */}
                        <div style={{
                            fontSize: 11,
                            fontWeight: 500,
                            color: 'rgba(255, 255, 255, 0.4)',
                            marginTop: 4,
                            background: 'rgba(255,255,255,0.05)',
                            padding: '2px 8px',
                            borderRadius: 10
                        }}>
                            H:{weather.high}°  L:{weather.low}°
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
