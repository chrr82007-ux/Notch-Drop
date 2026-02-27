import { useRef, useLayoutEffect } from 'react'
import { useNoteStore } from '../../stores'

export default function NoteWidget() {
    const { content, setContent } = useNoteStore()
    const containerRef = useRef<HTMLDivElement>(null)

    useLayoutEffect(() => {
        const div = containerRef.current
        if (!div) return

        const stop = (e: Event) => e.stopPropagation()

        // Block all interaction events at the native level
        const events = ['mousedown', 'pointerdown', 'touchstart', 'click', 'keydown', 'dblclick', 'mouseup', 'pointerup', 'touchend']
        events.forEach(event => div.addEventListener(event, stop, { capture: true })) // Capture phase to be sure

        return () => {
            events.forEach(event => div.removeEventListener(event, stop, { capture: true }))
        }
    }, [])

    return (
        <div className="widget-card" style={{ padding: 0, overflow: 'hidden', height: '100%' }}>
            <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 700, opacity: 0.5 }}>QUICK NOTE</span>
                <span style={{ fontSize: 12, opacity: 0.3 }}>{content.length > 0 ? `${content.length} chars` : 'empty'}</span>
            </div>
            <div
                ref={containerRef}
                className="nodrag"
                style={{
                    width: '100%',
                    height: 'calc(100% - 38px)',
                    position: 'relative',
                    zIndex: 100,
                    isolation: 'isolate',
                    cursor: 'text'
                }}
            >
                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Type something..."
                    spellCheck={false}
                    style={{
                        width: '100%',
                        height: '100%',
                        background: 'transparent',
                        border: 'none',
                        padding: 14,
                        color: 'white',
                        fontSize: 14,
                        lineHeight: 1.5,
                        resize: 'none',
                        outline: 'none',
                        fontFamily: 'inherit'
                    }}
                />
            </div>
        </div>
    )
}
