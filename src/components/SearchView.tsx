import { useState, useRef, useEffect } from 'react'

export default function SearchView() {
    const [query, setQuery] = useState('')
    const [url, setUrl] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [canGoBack, setCanGoBack] = useState(false)
    const webviewRef = useRef<any>(null)

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        if (!query.trim()) return

        let targetUrl = query
        // Check if query is a URL
        if (!/^https?:\/\//i.test(query) && query.includes('.') && !query.includes(' ')) {
            if (!/^https?:\/\//i.test(query)) {
                targetUrl = `https://${query}`
            }
        } else {
            // Use Bing (Edge) Search
            targetUrl = `https://www.bing.com/search?q=${encodeURIComponent(query)}`
        }

        setUrl(targetUrl)
    }

    useEffect(() => {
        const wb = webviewRef.current
        if (!wb) return

        const onDidStartLoading = () => setIsLoading(true)
        const onDidStopLoading = () => {
            setIsLoading(false)
            if (wb.canGoBack) setCanGoBack(wb.canGoBack())
        }

        const onDomReady = () => {
            // Force proper viewport but keep Light Mode
            if (wb.getURL().includes('bing.com')) {
                // 1. Inject viewport meta tag for proper mobile scaling
                wb.executeJavaScript(`
                    (function() {
                        try {
                            // Add viewport meta if not present
                            if (!document.querySelector('meta[name="viewport"]')) {
                                const meta = document.createElement('meta');
                                meta.name = 'viewport';
                                meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
                                document.head.appendChild(meta);
                            }
                        } catch(e) {}
                    })()
                `);

                // 2. Inject CSS for mobile integration (Light Mode Version)
                wb.insertCSS(`
                    /* Force proper sizing */
                    * {
                        -webkit-text-size-adjust: 100% !important;
                    }
                    
                    /* HIDE MOBILE HEADER ELEMENTS */
                    header, 
                    #b_header,
                    .b_header,
                    #sw_as,
                    .b_searchboxForm,
                    #b_pole,
                    .b_footer,
                    #b_footer {
                        display: none !important;
                    }

                    /* Full width/height content */
                    body, html {
                        background-color: #ffffff !important;
                        color: #333333 !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 100% !important;
                        height: 100% !important;
                        overflow-x: hidden !important;
                    }

                    #b_content {
                        padding: 0px !important;
                        margin: 0 !important;
                        background-color: #ffffff !important;
                        width: 100% !important;
                        min-height: 100% !important;
                    }

                    /* Mobile Cards */
                    .b_algo, .b_ans {
                        background-color: #ffffff !important;
                        box-shadow: 0 1px 3px rgba(0,0,0,0.1) !important;
                        border: none !important;
                        border-bottom: 1px solid #eee !important;
                        border-radius: 0px !important;
                        padding: 16px !important;
                        margin-bottom: 0px !important;
                        width: 100% !important;
                        box-sizing: border-box !important;
                    }
                    
                    /* Remove gaps */
                    li { margin-bottom: 0 !important; }

                    /* Typography for mobile */
                    a { color: #1a0dab !important; text-decoration: none !important; }
                    .b_title h2 { font-size: 16px !important; margin: 0 0 4px 0 !important; }
                    .b_caption { font-size: 13px !important; color: #4d5156 !important; line-height: 1.4 !important; }
                    cite { color: #202124 !important; font-size: 12px !important; display: block; margin-bottom: 4px; }

                    /* Scrollbar */
                    ::-webkit-scrollbar { width: 4px; background: #fff; }
                    ::-webkit-scrollbar-thumb { background: #ccc; border-radius: 2px; }
                `)
            }
        }

        wb.addEventListener('did-start-loading', onDidStartLoading)
        wb.addEventListener('did-stop-loading', onDidStopLoading)
        wb.addEventListener('dom-ready', onDomReady)

        return () => {
            if (wb) {
                wb.removeEventListener('did-start-loading', onDidStartLoading)
                wb.removeEventListener('did-stop-loading', onDidStopLoading)
                wb.removeEventListener('dom-ready', onDomReady)
            }
        }
    }, [url])

    const goBack = () => {
        if (webviewRef.current && webviewRef.current.canGoBack()) {
            webviewRef.current.goBack()
        }
    }

    return (
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Search Bar Header */}
            <div style={{ display: 'flex', gap: 8 }}>
                {/* Back Button */}
                <button
                    onClick={goBack}
                    style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        border: 'none',
                        background: 'rgba(255,255,255,0.1)',
                        color: 'white',
                        cursor: canGoBack ? 'pointer' : 'default',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: canGoBack ? 1 : 0.3
                    }}
                    disabled={!canGoBack}
                >
                    ←
                </button>

                <form onSubmit={handleSearch} style={{ flex: 1 }}>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search Bing or type URL..."
                        style={{
                            width: '100%',
                            height: 36,
                            padding: '0 12px',
                            borderRadius: 10,
                            background: 'rgba(255, 255, 255, 0.1)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            color: 'white',
                            fontSize: 13,
                            outline: 'none',
                        }}
                        autoFocus
                    />
                </form>
            </div>

            {/* Webview Container */}
            <div style={{
                flex: 1,
                borderRadius: 12,
                overflow: 'hidden',
                background: url ? '#ffffff' : 'transparent', // White only when searching
                position: 'relative',
                minHeight: 600, // Force Taller
                // border: '1px solid rgba(255,255,255,0.1)' // Removed border for cleaner look
            }}>
                {url ? (
                    <webview
                        ref={webviewRef}
                        src={url}
                        style={{
                            position: 'absolute', // Absolute fill to ensure no collapse
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            background: '#ffffff'
                        }}
                        // @ts-ignore
                        allowpopups="true"
                        // Mobile UA for better fitting in widget space
                        useragent="Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1"
                    />
                ) : (
                    <div style={{
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'rgba(255,255,255,0.3)',
                        flexDirection: 'column',
                        gap: 12
                    }}>
                        <span style={{ fontSize: 24 }}>🔎</span>
                        <span>Notch Search</span>
                    </div>
                )}

                {isLoading && (
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 2,
                        background: 'linear-gradient(90deg, transparent, var(--accent-blue), transparent)',
                        animation: 'loading 1.5s infinite',
                        zIndex: 10
                    }} />
                )}
                <style>{`
                    @keyframes loading {
                        0% { transform: translateX(-100%) }
                        100% { transform: translateX(100%) }
                    }
                `}</style>
            </div>
        </div >
    )
}
