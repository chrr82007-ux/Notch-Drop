
import React, { useEffect, useRef } from 'react'
import { usePluginStore, useWidgetStore } from '../../stores'

interface PluginWidgetProps {
    id: string
    size: 'small' | 'medium' | 'large'
}

export default function PluginWidget({ id, size }: PluginWidgetProps) {
    const iframeRef = useRef<HTMLIFrameElement>(null)

    // Lookup plugin
    const { activeItems } = useWidgetStore()
    const { plugins } = usePluginStore()

    const widgetItem = activeItems.find(i => i.id === id)
    const pluginId = widgetItem?.pluginId
    const plugin = plugins.find(p => p.id === pluginId)

    if (!plugin || !plugin.main) {
        // SAFETY: Render a visible error state so the user sees something is wrong
        // instead of an invisible click-blocking box.
        return (
            <div style={{
                width: '100%',
                height: '100%',
                borderRadius: 20,
                background: 'rgba(255, 69, 58, 0.2)', // Red tint
                border: '1px solid rgba(255, 69, 58, 0.5)',
                fontWeight: 600,
                display: 'flex', // FIX: Was missing, making flexDirection useless
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: 8
            }}>
                <span>⚠️ Plugin Error</span>
                <button
                    onClick={() => {
                        const { removeWidget } = useWidgetStore.getState()
                        const widget = activeItems.find(i => i.id === id)
                        if (widget) removeWidget(widget.id)
                    }}
                    style={{
                        background: 'rgba(0,0,0,0.2)',
                        border: 'none',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: 4,
                        cursor: 'pointer',
                        fontSize: 10
                    }}
                >
                    Remove Widget
                </button>
            </div>
        )
    }

    // Normalize path for Windows (replace backslashes with forward slashes)
    // const normalizedPath = plugin.path.replace(/\\/g, '/')
    // Try double slash if triple fails?? Browsers are picky.
    // Let's rely on the previous simple path but ensure it's encoded?
    // const src = `file:///${normalizedPath}/${plugin.main}`

    // RAW PATH ATTEMPT
    const src = `file://${plugin.path}/${plugin.main}`

    console.log('[PluginWidget] Loading iframe src:', src)
    console.log('[PluginWidget] Plugin Object:', plugin)

    useEffect(() => {
        // Here we could inject the windrop API into the iframe contentWindow
        // if we weren't using preload/contextBridge in the iframe itself.
    }, [])

    return (
        <div style={{
            width: '100%',
            height: '100%',
            borderRadius: 20,
            overflow: 'hidden',
            background: 'yellow', // DEBUG: Extreme visibility
            color: 'black',
            border: '2px solid red',
            // SAFETY: Force a minimum size and visible background so it's never 'invisible'
            minHeight: 50,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
        }}>
            {/* Fallback Text in case iframe fails to load content */}
            <div style={{ position: 'absolute', pointerEvents: 'none', fontSize: 10, opacity: 0.3 }}>
                Loading {plugin.name}...
            </div>
            <iframe
                ref={iframeRef}
                src={src}
                style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    pointerEvents: 'auto',
                    position: 'relative', // Ensure it sits on top of fallback
                    zIndex: 1
                }}
                onError={(e) => console.error("Iframe failed to load path:", src)}
            />
        </div>
    )
}
