import { useState } from 'react'
import { useTasksStore } from '../../stores'

interface TasksWidgetProps {
    size?: 'small' | 'medium' | 'large'
}

export default function TasksWidget({ size = 'large' }: TasksWidgetProps) {
    const { tasks, addTask, toggleTask, removeTask, updateTask } = useTasksStore()
    const isSmall = size === 'small'

    return (
        <div className="widget-card" style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            padding: isSmall ? 10 : 16, // Tighter padding for small
        }}>
            {/* Header */}
            {!isSmall && (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 16,
                    padding: '0 4px'
                }}>
                    <span style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: '#ffffff',
                        textTransform: 'uppercase',
                        letterSpacing: 1,
                        opacity: 0.9
                    }}>
                        Tasks
                    </span>
                    <button
                        onClick={() => addTask('New Task')}
                        style={{
                            fontSize: 14,
                            color: '#ffffff',
                            background: '#3b82f6',
                            border: 'none',
                            cursor: 'pointer',
                            borderRadius: 12,
                            width: 24,
                            height: 24,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 2px 8px rgba(59, 130, 246, 0.5)',
                            transition: 'transform 0.2s',
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                        title="Add task"
                    >
                        ＋
                    </button>
                </div>
            )}

            {/* Task List */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: isSmall ? 4 : 8,
                overflow: 'auto',
                paddingRight: 4,
                paddingBottom: isSmall ? 28 : 0,
                position: 'relative',
                maskImage: 'linear-gradient(to bottom, black calc(100% - 20px), transparent 100%)'
            }}>
                {(isSmall ? tasks.slice(0, 4) : tasks).map(task => (
                    <TaskRow
                        key={task.id}
                        title={task.title}
                        isCompleted={task.isCompleted}
                        onToggle={() => toggleTask(task.id)}
                        onRemove={() => removeTask(task.id)}
                        onUpdate={(title) => updateTask(task.id, title)}
                        mini={isSmall}
                    />
                ))}

                {tasks.length === 0 && (
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'rgba(255, 255, 255, 0.4)',
                        fontSize: isSmall ? 11 : 13,
                        gap: 8,
                        cursor: 'pointer'
                    }} onClick={() => addTask('New Task')}>
                        <span style={{ fontSize: isSmall ? 18 : 24, opacity: 0.6 }}>📝</span>
                        <span>{isSmall ? 'No tasks' : 'No tasks yet'}</span>
                    </div>
                )}

                {/* Floating Add Button for Small View */}
                {isSmall && tasks.length > 0 && (
                    <div style={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        left: 0,
                        display: 'flex',
                        justifyContent: 'center',
                        paddingTop: 12,
                        paddingBottom: 2,
                        background: 'linear-gradient(to top, rgba(30,30,35,0.95) 20%, transparent 100%)',
                        pointerEvents: 'none'
                    }}>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                addTask('New Task')
                            }}
                            style={{
                                pointerEvents: 'auto',
                                background: 'rgba(255,255,255,0.15)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                color: 'white',
                                borderRadius: 8,
                                width: '90%',
                                height: 24,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 16,
                                cursor: 'pointer',
                                backdropFilter: 'blur(4px)',
                                transition: 'background 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'}
                        >
                            +
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

interface TaskRowProps {
    title: string
    isCompleted: boolean
    onToggle: () => void
    onRemove: () => void
    mini?: boolean
}

function TaskRow({ title, isCompleted, onToggle, onRemove, onUpdate, mini }: TaskRowProps & { onUpdate: (title: string) => void }) {
    const [isHovered, setIsHovered] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [editValue, setEditValue] = useState(title)

    const handleKeyDown = (e: React.KeyboardEvent) => {
        // Stop bubbling so dnd-kit doesn't catch Space/Enter as drag signals
        e.stopPropagation()

        if (e.key === 'Enter') {
            if (editValue.trim()) {
                onUpdate(editValue.trim())
            } else {
                setEditValue(title) // Revert if empty
            }
            setIsEditing(false)
        } else if (e.key === 'Escape') {
            setEditValue(title)
            setIsEditing(false)
        }
    }
    const handleBlur = () => {
        if (editValue.trim()) {
            onUpdate(editValue.trim())
        } else {
            setEditValue(title)
        }
        setIsEditing(false)
    }

    return (

        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: mini ? 6 : 10,
                padding: mini ? '4px 6px' : '10px 12px',
                borderRadius: mini ? 8 : 12,
                background: isHovered && !mini ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                minHeight: mini ? 24 : 32, // Enforce min height
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <button
                onClick={(e) => {
                    e.stopPropagation()
                    onToggle()
                }}
                style={{
                    fontSize: mini ? 10 : 14,
                    padding: 0,
                    width: mini ? 14 : 18,
                    height: mini ? 14 : 18,
                    borderRadius: mini ? 4 : 6,
                    background: isCompleted ? '#3b82f6' : 'rgba(255, 255, 255, 0.1)',
                    border: isCompleted ? 'none' : '2px solid rgba(255, 255, 255, 0.3)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    transition: 'all 0.2s',
                    flexShrink: 0
                }}
            >
                {isCompleted && '✓'}
            </button>

            {isEditing ? (
                <input
                    autoFocus
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onBlur={handleBlur}
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    style={{
                        flex: 1,
                        background: 'transparent',
                        border: 'none',
                        borderBottom: '1px solid #3b82f6',
                        color: '#ffffff',
                        fontSize: mini ? 11 : 13,
                        padding: '0 0 2px 0',
                        outline: 'none',
                        fontFamily: 'inherit',
                        minWidth: 0,
                    }}
                />
            ) : (
                <span
                    onDoubleClick={(e) => {
                        e.stopPropagation()
                        if (!isCompleted) {
                            setEditValue(title)
                            setIsEditing(true)
                        }
                    }}
                    style={{
                        flex: 1,
                        fontSize: mini ? 11 : 13,
                        color: isCompleted ? 'rgba(255, 255, 255, 0.5)' : '#ffffff',
                        textDecoration: isCompleted ? 'line-through' : 'none',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        fontWeight: 500,
                        userSelect: 'none',
                        opacity: isCompleted ? 0.7 : 1
                    }}
                >
                    {title}
                </span>
            )}

            {isHovered && !mini && !isEditing && (
                <button
                    onClick={(e) => {
                        e.stopPropagation()
                        onRemove()
                    }}
                    style={{
                        fontSize: 14,
                        color: 'rgba(255, 255, 255, 0.5)',
                        padding: 4,
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        background: 'rgba(255, 255, 255, 0.1)',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                    title="Remove"
                >
                    ✕
                </button>
            )}
        </div>
    )
}

