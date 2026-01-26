import { useState, useEffect } from 'react'

interface CalendarWidgetProps {
    size?: 'small' | 'medium' | 'large'
}

export default function CalendarWidget({ size = 'small' }: CalendarWidgetProps) {
    const [currentDate, setCurrentDate] = useState(new Date())
    const isSmall = size === 'small'
    const [events] = useState([
        { time: '10:00 AM', title: 'Team Standup', color: '#3b82f6' },
        { time: '2:00 PM', title: 'Design Review', color: '#8b5cf6' },
    ])

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentDate(new Date())
        }, 60000) // Update every minute

        return () => clearInterval(interval)
    }, [])

    const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'short' })
    const monthName = currentDate.toLocaleDateString('en-US', { month: 'short' })
    const dayNumber = currentDate.getDate()

    return (
        <div className="widget-card" style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            padding: 16,
        }}>
            {isSmall ? (
                // Small Layout: Dedicated Date View
                <div style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 16,
                }}>
                    {/* Big Number */}
                    <span style={{
                        fontSize: 64,
                        fontWeight: 200,
                        color: '#ffffff',
                        lineHeight: 1,
                        letterSpacing: -4,
                        textShadow: '0 4px 20px rgba(0,0,0,0.5)',
                        fontVariantNumeric: 'tabular-nums'
                    }}>
                        {dayNumber}
                    </span>

                    {/* Day & Month */}
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        gap: 2,
                    }}>
                        <span style={{
                            fontSize: 18,
                            fontWeight: 800,
                            color: '#ff453a',
                            textTransform: 'uppercase',
                            letterSpacing: 0.5,
                            lineHeight: 1
                        }}>
                            {dayName}
                        </span>
                        <span style={{
                            fontSize: 14,
                            fontWeight: 500,
                            color: 'rgba(255, 255, 255, 0.6)',
                            textTransform: 'uppercase',
                            letterSpacing: 1,
                        }}>
                            {monthName}
                        </span>
                    </div>
                </div>
            ) : (
                // Medium/Large Layout: Row with Events
                <div style={{ display: 'flex', flexDirection: 'row', gap: 16, height: '100%' }}>
                    {/* Date Display (Left Side) */}
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 2,
                        padding: '12px',
                        background: 'rgba(255, 255, 255, 0.08)',
                        borderRadius: 16,
                        minWidth: 68,
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                        boxShadow: 'inset 0 0 10px rgba(0,0,0,0.2)'
                    }}>
                        <span style={{
                            fontSize: 12,
                            fontWeight: 800,
                            color: '#ff453a',
                            textTransform: 'uppercase',
                            letterSpacing: 1,
                        }}>
                            {dayName}
                        </span>
                        <span style={{
                            fontSize: 36,
                            fontWeight: 300,
                            color: '#ffffff',
                            lineHeight: 1,
                            letterSpacing: -1,
                            textShadow: '0 2px 8px rgba(0, 0, 0, 0.5)',
                        }}>
                            {dayNumber}
                        </span>
                        <span style={{
                            fontSize: 10,
                            color: 'rgba(255, 255, 255, 0.5)',
                            fontWeight: 600,
                            textTransform: 'uppercase',
                            marginTop: 2
                        }}>
                            {monthName}
                        </span>
                    </div>

                    {/* Upcoming Events */}
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                        overflow: 'hidden',
                        justifyContent: 'center'
                    }}>
                        <div style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: 'rgba(255, 255, 255, 0.5)',
                            textTransform: 'uppercase',
                            letterSpacing: 1,
                            marginBottom: 2
                        }}>
                            Upcoming
                        </div>

                        {events.length > 0 ? (
                            events.slice(0, 2).map((event, i) => (
                                <div
                                    key={i}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 12,
                                        padding: '8px 12px',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        borderRadius: 12,
                                        borderLeft: `3px solid ${event.color}`,
                                        border: `1px solid rgba(255,255,255,0.05)`,
                                        transition: 'background 0.2s',
                                    }}
                                >
                                    <span style={{
                                        fontSize: 11,
                                        color: 'rgba(255, 255, 255, 0.6)',
                                        minWidth: 52,
                                        fontWeight: 600,
                                        fontVariantNumeric: 'tabular-nums'
                                    }}>
                                        {event.time}
                                    </span>
                                    <span style={{
                                        fontSize: 13,
                                        color: '#ffffff',
                                        fontWeight: 500,
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                    }}>
                                        {event.title}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <div style={{
                                flex: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'rgba(255, 255, 255, 0.3)',
                                fontSize: 13,
                                fontWeight: 500
                            }}>
                                No events today
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

