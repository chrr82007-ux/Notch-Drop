import { useState, useEffect, useCallback, useMemo } from 'react'
import { createPortal } from 'react-dom'
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    MouseSensor,
    TouchSensor,
    useSensor,
    useSensors,
    DragOverlay,
    defaultDropAnimationSideEffects,
    DragStartEvent,
    DragEndEvent,
} from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, rectSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion, AnimatePresence } from 'framer-motion'
import { useWidgetStore, useThemeStore, WidgetItem, WidgetType } from '../stores'


import MusicWidget from './widgets/MusicWidget'
import CalendarWidget from './widgets/CalendarWidget'
import CpuWidget from './widgets/CpuWidget'
import ClockWidget from './widgets/ClockWidget'
import ShortcutsWidget from './widgets/ShortcutsWidget'
import TasksWidget from './widgets/TasksWidget'
import ActionsWidget from './widgets/ActionsWidget'
import NoteWidget from './widgets/NoteWidget'
import LauncherWidget from './widgets/LauncherWidget'
import FocusWidget from './widgets/FocusWidget'
import TimerWidget from './widgets/TimerWidget'
import PluginWidget from './widgets/PluginWidget'

// Widget Mapping
const widgetComponents: Record<WidgetType, React.ComponentType<any>> = {
    music: MusicWidget,
    calendar: CalendarWidget,
    cpu: CpuWidget,
    clock: ClockWidget,
    shortcuts: ShortcutsWidget,
    tasks: TasksWidget,
    actions: ActionsWidget,
    note: NoteWidget,
    launcher: LauncherWidget,
    focus: FocusWidget,
    timer: TimerWidget,
    'external-plugin': PluginWidget,
    empty: () => <div className="glass-light" style={{ width: '100%', height: '100%', borderRadius: 20 }} />
}

export default function HomeView() {
    const { activeItems, setActiveItems, getSize, setSize, removeWidget, widgetSizes } = useWidgetStore()
    const { widgetGap } = useThemeStore()
    const [activeId, setActiveId] = useState<string | null>(null)
    const [widgetDimensions, setWidgetDimensions] = useState<Record<string, { width: string; height: string }>>({})
    const [containerRef, setContainerRef] = useState<HTMLElement | null>(null)
    const [contextMenu, setContextMenu] = useState<{ x: number, y: number, id: string } | null>(null)

    // SYNCHRONOUS DRAG STATE (Mac pattern) - prevents async crashes and jank

    // Cleanup ghost widgets
    useEffect(() => {
        const invalidItems = activeItems.filter(item => !widgetComponents[item.type])
        if (invalidItems.length > 0) {
            console.log('Removing invalid widgets:', invalidItems)
            invalidItems.forEach(item => removeWidget(item.id))
        }
    }, [activeItems, removeWidget])

    // Optimized sensor config for smooth, responsive dragging
    const sensors = useSensors(
        useSensor(MouseSensor, {
            activationConstraint: {
                distance: 5, // 5px movement required to start drag
            }
        }),
        useSensor(TouchSensor, {
            activationConstraint: {
                delay: 250,
                tolerance: 5,
            }
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
            scrollBehavior: 'smooth',
        })
    )

    // SIMPLE STABLE LAYOUT - Fixes crash
    const layoutMap = useMemo(() => {
        const map: Record<string, { width: string; height: string }> = {}

        activeItems.forEach((item) => {
            const size = getSize(item.type)
            const isSmall = size === 'small'

            map[item.id] = {
                width: isSmall ? `calc(50% - ${widgetGap / 2}px)` : '100%',
                height: size === 'large' ? '250px' : '120px',
            }
        })

        return map
    }, [activeItems, getSize, widgetGap, widgetSizes])

    // SMART PACKING ALGORITHM
    // Automatically inserts spacers to fill gaps and maintaining a dense layout.
    useEffect(() => {
        // Skip packing while dragging to prevent layout thrashing
        if (activeId) return

        const realItems = activeItems.filter(i => i.type !== 'empty')
        const spacerPool = activeItems.filter(i => i.type === 'empty')
        const packedItems: WidgetItem[] = []
        let currentSlots = 0
        let spacerCount = 0 // Global counter for stable IDs

        // Helper to get/create spacer
        const getSpacer = (index: number) => {
            // Try to find an existing spacer first to maintain state if any (though empty widgets usually have no state)
            const existingSpacer = spacerPool.shift();
            if (existingSpacer) return existingSpacer;

            // Create a STABLE ID based on index to prevent infinite loops in useEffect
            return { id: `spacer-auto-${index}`, type: 'empty' } as WidgetItem
        }

        realItems.forEach(item => {
            const size = getSize(item.type)
            // Small = 1 slot, Medium/Large = 2 slots (full width)
            const itemSlots = size === 'small' ? 1 : 2

            // If item doesn't fit in current row, fill rest with spacers
            if (currentSlots + itemSlots > 2) {
                const needed = 2 - currentSlots
                for (let i = 0; i < needed; i++) {
                    packedItems.push(getSpacer(spacerCount++))
                }
                currentSlots = 0
            }

            // Add the item
            packedItems.push(item)
            currentSlots += itemSlots

            // If row full, reset
            if (currentSlots >= 2) {
                currentSlots = 0
            }
        })

        // Ensure minimum 4 items (2 rows) look, or just fill the last row if odd
        if (currentSlots > 0 && currentSlots < 2) {
            packedItems.push(getSpacer(spacerCount++))
        }

        // Optional: Ensure minimum vertical space (e.g. at least 2 rows visual)
        // But let's stick to just "packing" for now to fix the gaps.

        // Check if layout actually changed to avoid infinite loops
        const isDifferent =
            packedItems.length !== activeItems.length ||
            packedItems.some((pi, idx) => pi.id !== activeItems[idx]?.id)

        if (isDifferent) {
            setActiveItems(packedItems)
        }
    }, [activeItems, activeId, setActiveItems, getSize])

    const handleDragStart = useCallback((event: DragStartEvent) => {
        const draggedId = event.active.id as string
        setActiveId(draggedId)
        // Store pre-calculated layout dimensions
        setWidgetDimensions(layoutMap)
    }, [layoutMap])

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event

        if (over && active.id !== over.id) {
            const oldIndex = activeItems.findIndex((item) => item.id === active.id)
            const newIndex = activeItems.findIndex((item) => item.id === over.id)

            setActiveItems(arrayMove(activeItems, oldIndex, newIndex))
        }

        setActiveId(null)
        setWidgetDimensions({})
    }

    function handleSizeToggle(id: string, type: WidgetType) {
        const currentSize = getSize(type)
        let newSize = currentSize

        // Cycle sizes: Small -> Medium -> Large (if supported) -> Small
        if (currentSize === 'small') newSize = 'medium'
        else if (currentSize === 'medium') newSize = type === 'tasks' ? 'large' : 'small'
        else if (currentSize === 'large') newSize = 'small'

        setSize(id, newSize)
    }

    const handleContextMenu = (x: number, y: number, id: string) => {
        setContextMenu({ x, y, id })
    }

    const closeContextMenu = () => setContextMenu(null)

    // Close on click outside
    useEffect(() => {
        if (contextMenu) {
            window.addEventListener('click', closeContextMenu)
            return () => window.removeEventListener('click', closeContextMenu)
        }
    }, [contextMenu])


    // Optimized drop animation for smooth feel
    const dropAnimation = useMemo(() => ({
        duration: 200,
        easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
        sideEffects: defaultDropAnimationSideEffects({
            styles: {
                active: { opacity: '0.5' },
            },
        }),
    }), [])

    return (
        <div style={{ paddingBottom: 0 }}>
            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <div
                    ref={setContainerRef}
                    style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: widgetGap,
                        alignContent: 'flex-start',
                        alignItems: 'flex-start',
                        width: '100%',
                        maxWidth: '400px',
                        overflow: 'hidden',
                        height: 'auto', // Strictly auto height
                        minHeight: 0, // Ensure no min height
                    }}
                >
                    <SortableContext items={activeItems} strategy={rectSortingStrategy}>
                        {activeItems.map((item) => {
                            // Use PRE-CALCULATED layout - zero runtime calculation
                            const layout = activeId ? (widgetDimensions[item.id] || layoutMap[item.id]) : layoutMap[item.id]
                            const { width, height } = layout

                            // If it's a spacer, use specific styling (invisible but taking up space)
                            const isSpacer = item.type === 'empty'

                            console.log('[HomeView] Rendering:', item.type, item.id)
                            return (
                                <SortableWidget
                                    key={item.id}
                                    item={item}
                                    width={width}
                                    height={height}
                                    isDragging={activeId === item.id}
                                    onSizeToggle={() => {
                                        if (isSpacer) return
                                        // For Tasks, don't toggle on double click - handle internally
                                        if (item.type === 'tasks') return
                                        handleSizeToggle(item.id, item.type)
                                    }}
                                    onContextMenu={(x, y) => !isSpacer && handleContextMenu(x, y, item.id)}
                                />
                            )
                        })}
                    </SortableContext>
                </div>

                {typeof document !== 'undefined' && createPortal(
                    <DragOverlay
                        dropAnimation={dropAnimation}
                        style={{ cursor: 'grabbing', zIndex: 9999 }}
                    >
                        {activeId && widgetDimensions[activeId] ? (() => {
                            const activeItem = activeItems.find(i => i.id === activeId)!
                            const storedDim = widgetDimensions[activeId]

                            // Dynamic width calculation to match container exactly
                            // This prevents jumping due to size mismatches
                            const containerWidth = containerRef?.getBoundingClientRect().width || 400
                            const isSmall = storedDim.width.includes('calc') || storedDim.width.includes('50%')
                            const realWidth = isSmall
                                ? (containerWidth - widgetGap) / 2
                                : containerWidth

                            return (
                                <div style={{
                                    width: `${realWidth}px`,
                                    height: storedDim.height,
                                    transition: 'none',
                                    boxSizing: 'border-box',
                                    position: 'relative', // Ensure relative context for children
                                    transform: 'translate3d(0,0,0)', // Force GPU layer to prevent rendering glitches
                                }}>
                                    <DragPreviewWidget item={activeItem} />
                                </div>
                            )
                        })() : null}
                    </DragOverlay>,
                    document.body
                )}
            </DndContext>

            {activeItems.length === 0 && (
                <div style={{
                    padding: 40,
                    textAlign: 'center',
                    color: 'var(--text-tertiary)',
                    fontSize: 14
                }}>
                    No widgets added
                </div>
            )}

            {/* Context Menu Portal */}
            <AnimatePresence>
                {contextMenu && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.1 }}
                        style={{
                            position: 'fixed',
                            top: contextMenu.y,
                            left: contextMenu.x,
                            zIndex: 10000,
                            background: 'rgba(30,30,30,0.95)',
                            backdropFilter: 'blur(20px)',
                            borderRadius: 12,
                            border: '1px solid rgba(255,255,255,0.1)',
                            padding: 4,
                            minWidth: 140,
                            boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                        }}
                    >
                        <button
                            onClick={() => {
                                removeWidget(contextMenu.id)
                                closeContextMenu()
                            }}
                            style={{
                                width: '100%',
                                textAlign: 'left',
                                padding: '8px 12px',
                                border: 'none',
                                background: 'none',
                                color: '#ff453a',
                                fontSize: 13,
                                borderRadius: 8,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,69,58,0.1)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                        >
                            <span>🗑️</span>
                            <span>Remove Widget</span>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

function SortableWidget({
    item, width, height, isDragging: externalIsDragging, onSizeToggle, onContextMenu
}: {
    item: WidgetItem, width: string, height: string, isDragging?: boolean, onSizeToggle: () => void, onContextMenu: (x: number, y: number) => void
}) {
    const { getSize, togglePin } = useWidgetStore()
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging: internalIsDragging,
        isSorting,
    } = useSortable({
        id: item.id,
        disabled: item.type === 'empty' || item.pinned,
        transition: {
            duration: 200, // Faster for snappier feel
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)', // Smooth ease-out-expo
        },
    })

    const isDragging = externalIsDragging || internalIsDragging

    // Optimized style object with GPU acceleration hints
    const style = useMemo(() => ({
        // Use Translate instead of Transform to avoid scaling issues
        transform: CSS.Translate.toString(transform),
        transition: isSorting ? transition : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
        width,
        height,
        // Lock dimensions during drag for stability
        minWidth: width,
        maxWidth: width,
        minHeight: height,
        maxHeight: height,
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0 : 1,
        position: 'relative' as const,
        touchAction: 'none',
        flexShrink: 0,
        flexGrow: 0,
        flexBasis: width,
        boxSizing: 'border-box' as const,
        visibility: item.type === 'empty' ? 'hidden' : 'visible',
        willChange: isSorting || isDragging ? 'transform' : 'auto', // GPU hint only when needed
    } as React.CSSProperties), [transform, transition, width, height, isDragging, isSorting, item.type])

    const Component = widgetComponents[item.type]

    if (!Component) return null

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...(!item.pinned ? attributes : {})}
            {...(!item.pinned ? listeners : {})}
            onContextMenu={(e) => {
                e.preventDefault()
                onContextMenu(e.clientX, e.clientY)
            }}
        >
            <div
                onDoubleClick={(e) => {
                    e.stopPropagation()
                    onSizeToggle()
                }}
                style={{
                    width: '100%',
                    height: '100%',
                    minHeight: 0,
                    position: 'relative'
                }}
            >
                {/* Pin Button */}
                <button
                    onClick={(e) => {
                        e.stopPropagation()
                        togglePin(item.id)
                    }}
                    style={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        width: 20,
                        height: 20,
                        borderRadius: 10,
                        border: 'none',
                        background: item.pinned ? 'var(--accent-blue)' : 'rgba(255,255,255,0.05)',
                        color: 'white',
                        fontSize: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        zIndex: 10,
                        opacity: item.pinned ? 1 : 0,
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                    className="pin-btn"
                >
                    {item.pinned ? '📍' : '📌'}
                </button>

                <style>{`
                    .widget-card:hover .pin-btn {
                        opacity: 1 !important;
                    }
                `}</style>

                <Component size={getSize(item.type)} id={item.id} />
            </div>
        </div>
    )
}

// Drag Preview Widget - shows exactly what the widget looks like while dragging
function DragPreviewWidget({ item }: { item: WidgetItem }) {
    const { getSize } = useWidgetStore()
    const Component = widgetComponents[item.type]

    if (!Component) return null

    return (
        <motion.div
            initial={{ scale: 1, opacity: 1 }}
            animate={{ scale: 1.05, opacity: 0.95, rotate: 2 }}
            transition={{
                type: 'spring',
                stiffness: 300,
                damping: 20,
            }}
            style={{
                width: '100%',
                height: '100%',
                cursor: 'grabbing',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)',
                borderRadius: 20,
                overflow: 'hidden',
                willChange: 'transform, opacity',
                transformOrigin: 'center center', // Ensure scaling is centered
            }}
        >
            <Component size={getSize(item.type)} />
        </motion.div>
    )
}
