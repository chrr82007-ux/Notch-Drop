import { useState, useRef, useEffect } from 'react'
import { useTasksStore, useWidgetStore } from '../../stores'
import { motion, AnimatePresence } from 'framer-motion'

interface TasksWidgetProps {
    size?: 'small' | 'medium' | 'large'
    id?: string // Added ID for self-resizing
}

export default function TasksWidget({ size = 'large', id }: TasksWidgetProps) {
    const { tasks, addTask, toggleTask, removeTask, updateTask } = useTasksStore()
    const { setSize } = useWidgetStore()
    const isSmall = size === 'small'
    const listRef = useRef<HTMLDivElement>(null)

    // Stop propagation on the list to prevent dragging the widget when interacting with tasks
    const handleListPointerDown = (e: React.PointerEvent) => {
        e.stopPropagation()
    }

    const toggleSize = () => {
        if (!id) return
        // Binary toggle: if small -> large, else -> small (skip medium)
        const newSize = isSmall ? 'large' : 'small'
        setSize(id, newSize)
    }

    return (
        <div className="widget-card" style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            padding: 0, // Remove padding from card, put in children for better control
            overflow: 'hidden',
            position: 'relative'
        }}>
            {/* Header */}
            {!isSmall && (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 16px 12px 16px',
                    borderBottom: '1px solid rgba(255,255,255,0.05)'
                }}>
                    <span style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: 'rgba(255,255,255,0.9)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6
                    }}>
                        <span style={{ fontSize: 16 }}>✓</span> TASKS
                    </span>
                    <div style={{ display: 'flex', gap: 8 }}>
                        {/* Minimize/Resize Button */}
                        <button
                            onClick={(e) => {
                                e.stopPropagation()
                                toggleSize()
                            }}
                            onPointerDown={(e) => e.stopPropagation()}
                            title="Wrap / Minimize"
                            style={{
                                width: 24,
                                height: 24,
                                borderRadius: 6,
                                background: 'transparent',
                                border: 'none',
                                color: 'rgba(255,255,255,0.5)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                            className="hover-bright"
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="15 3 21 3 21 9"></polyline>
                                <polyline points="9 21 3 21 3 15"></polyline>
                                <line x1="21" y1="3" x2="14" y2="10"></line>
                                <line x1="3" y1="21" x2="10" y2="14"></line>
                            </svg>
                        </button>

                        <button
                            onClick={(e) => {
                                e.stopPropagation()
                                addTask('New Task')
                            }}
                            onPointerDown={(e) => e.stopPropagation()}
                            style={{
                                fontSize: 16,
                                color: 'white',
                                background: 'rgba(255,255,255,0.1)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                cursor: 'pointer',
                                borderRadius: 6,
                                width: 24,
                                height: 24,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.2s',
                            }}
                            className="hover-bright"
                        >
                            +
                        </button>
                    </div>
                </div>
            )}

            {/* Task List */}
            <div
                ref={listRef}
                onPointerDown={handleListPointerDown}
                onClick={(e) => e.stopPropagation()}
                className="no-drag"
                style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0,
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    padding: isSmall ? '12px 8px' : '0',
                    scrollbarWidth: 'none', // Hide scrollbar for cleaner look
                }}>
                <style>
                    {`
                        .no-drag::-webkit-scrollbar { display: none; }
                        .task-row:hover { background: rgba(255,255,255,0.04); }
                        .hover-bright:hover { background: rgba(255,255,255,0.2) !important; }
                    `}
                </style>

                <AnimatePresence initial={false}>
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
                </AnimatePresence>

                {tasks.length === 0 && (
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'rgba(255, 255, 255, 0.3)',
                        fontSize: 13,
                        gap: 8,
                        minHeight: 100,
                        cursor: 'pointer'
                    }}
                        onClick={() => addTask('New Task')}
                    >
                        <span style={{ fontSize: 24, opacity: 0.5 }}>📝</span>
                        <span>Empty List</span>
                    </div>
                )}
            </div>

            {/* Floating Add Button for Small View (if has items) */}
            {isSmall && (
                <div style={{
                    padding: '8px',
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 100%)',
                    display: 'flex',
                    justifyContent: 'center',
                    gap: 8
                }}>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            addTask('New Task')
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        style={{
                            flex: 1,
                            background: 'rgba(255,255,255,0.15)',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: 'white',
                            borderRadius: 12,
                            height: 28,
                            fontSize: 18,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                        }}
                    >
                        +
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            toggleSize()
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        title="Expand"
                        style={{
                            width: 28,
                            height: 28,
                            background: 'rgba(255,255,255,0.1)',
                            backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: 'rgba(255,255,255,0.7)',
                            borderRadius: 12,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                        }}
                    >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="15 3 21 3 21 9"></polyline>
                            <polyline points="9 21 3 21 3 15"></polyline>
                            <line x1="21" y1="3" x2="14" y2="10"></line>
                            <line x1="3" y1="21" x2="10" y2="14"></line>
                        </svg>
                    </button>
                </div>
            )}
        </div>
    )
}

interface TaskRowProps {
    title: string
    isCompleted: boolean
    onToggle: () => void
    onRemove: () => void
    mini?: boolean
    onUpdate: (title: string) => void
}

function TaskRow({ title, isCompleted, onToggle, onRemove, onUpdate, mini }: TaskRowProps) {
    const [isHovered, setIsHovered] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [editValue, setEditValue] = useState(title)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus()
        }
    }, [isEditing])

    const save = () => {
        if (editValue.trim()) {
            onUpdate(editValue.trim())
        } else {
            setEditValue(title)
        }
        setIsEditing(false)
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="task-row"
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: mini ? '6px 8px' : '10px 16px',
                paddingRight: mini ? 8 : 40, // Reserve space for remove button
                borderBottom: mini ? 'none' : '1px solid rgba(255,255,255,0.03)',
                cursor: 'default',
                position: 'relative',
                height: mini ? 32 : 44,
                minHeight: mini ? 32 : 44,
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <button
                onClick={(e) => {
                    e.stopPropagation()
                    onToggle()
                }}
                onPointerDown={(e) => e.stopPropagation()}
                style={{
                    width: 18,
                    height: 18,
                    borderRadius: 6,
                    background: isCompleted ? '#3b82f6' : 'rgba(255, 255, 255, 0.1)',
                    border: isCompleted ? 'none' : '1px solid rgba(255, 255, 255, 0.3)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: 10,
                    flexShrink: 0,
                    marginTop: 1
                }}
            >
                {isCompleted && '✓'}
            </button>

            <div style={{ flex: 1, position: 'relative', height: '100%', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
                {isEditing ? (
                    <input
                        ref={inputRef}
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={save}
                        onKeyDown={(e) => {
                            e.stopPropagation()
                            if (e.key === 'Enter') save()
                            if (e.key === 'Escape') {
                                setEditValue(title)
                                setIsEditing(false)
                            }
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        style={{
                            width: '100%',
                            background: 'transparent',
                            border: 'none',
                            borderBottom: '1px solid #3b82f6',
                            color: 'white',
                            fontSize: mini ? 12 : 14,
                            outline: 'none',
                            padding: 0,
                            margin: 0,
                            fontFamily: 'inherit'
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
                            fontSize: mini ? 12 : 14,
                            color: isCompleted ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.9)',
                            textDecoration: isCompleted ? 'line-through' : 'none',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            width: '100%',
                            display: 'block',
                            userSelect: 'none'
                        }}
                    >
                        {title}
                    </span>
                )}
            </div>

            <AnimatePresence>
                {isHovered && !mini && (
                    <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        onClick={(e) => {
                            e.stopPropagation()
                            onRemove()
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        style={{
                            position: 'absolute',
                            right: 12,
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            background: 'rgba(255,255,255,0.1)',
                            border: 'none',
                            color: 'rgba(255,255,255,0.6)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            fontSize: 10
                        }}
                        className="hover-bright"
                    >
                        ✕
                    </motion.button>
                )}
            </AnimatePresence>
        </motion.div>
    )
}

