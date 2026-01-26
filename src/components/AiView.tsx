
import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// --- Store ---
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent'

interface Message {
    id: string
    role: 'user' | 'assistant'
    content: string
    timestamp: number
}

type PersonalityKey = 'professional' | 'friendly' | 'casual'

interface AiState {
    apiKey: string | null // OpenAI Key
    geminiKey: string | null // Gemini Key
    provider: 'openai' | 'gemini'
    personality: PersonalityKey
    messages: Message[]
    setApiKey: (key: string | null) => void
    setGeminiKey: (key: string | null) => void
    setProvider: (provider: 'openai' | 'gemini') => void
    setPersonality: (personality: PersonalityKey) => void
    addMessage: (role: 'user' | 'assistant', content: string) => void
    clearMessages: () => void
}

export const useAiStore = create<AiState>()(
    persist(
        (set) => ({
            apiKey: null,
            geminiKey: null,
            provider: 'openai',
            personality: 'friendly',
            messages: [{
                id: 'welcome',
                role: 'assistant',
                content: 'Hello! Verify your API key in settings to start chatting.',
                timestamp: Date.now()
            }],
            setApiKey: (key) => set({ apiKey: key }),
            setGeminiKey: (key) => set({ geminiKey: key }),
            setProvider: (provider) => set({ provider }),
            setPersonality: (personality) => set({ personality }),
            addMessage: (role, content) => set((state) => ({
                messages: [...state.messages, {
                    id: Date.now().toString(),
                    role,
                    content,
                    timestamp: Date.now()
                }]
            })),
            clearMessages: () => set({
                messages: [{
                    id: 'welcome',
                    role: 'assistant',
                    content: 'Chat cleared. How can I help?',
                    timestamp: Date.now()
                }]
            })
        }),
        { name: 'notchdrop-ai' }
    )
)

// --- View Store for Mode ---
type AiMode = 'api' | 'web'
type WebService = 'gemini' | 'deepseek' | 'chatgpt' | 'claude'

interface AiViewState {
    mode: AiMode
    webService: WebService
    isLoggedIn: Record<WebService, boolean>
    setMode: (mode: AiMode) => void
    setWebService: (service: WebService) => void
    setLoggedIn: (service: WebService, loggedIn: boolean) => void
}

export const useAiViewStore = create<AiViewState>()(
    persist(
        (set) => ({
            mode: 'web', // Default to web for "no api key" experience
            webService: 'chatgpt',
            isLoggedIn: {
                gemini: false,
                chatgpt: false,
                claude: false,
                deepseek: false
            },
            setMode: (mode) => set({ mode }),
            setWebService: (service) => set({ webService: service }),
            setLoggedIn: (service, loggedIn) => set((state) => ({
                isLoggedIn: { ...state.isLoggedIn, [service]: loggedIn }
            }))
        }),
        { name: 'notchdrop-ai-view-settings' }
    )
)

// Simple formatter for bold text
const formatMessage = (text: string) => {
    // Escape HTML first to prevent XSS
    let safeText = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    // Bold: **text**
    safeText = safeText.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');

    // Italic: *text* (if not bold)
    safeText = safeText.replace(/(?<!\*)\*(?![*])(.*?)(?<!\*)\*(?![*])/g, '<i>$1</i>');

    // Code blocks (simple)
    safeText = safeText.replace(/```([\s\S]*?)```/g, '<pre style="background:rgba(0,0,0,0.3);padding:8px;border-radius:6px;overflow-x:auto;"><code>$1</code></pre>');

    // Inline code
    safeText = safeText.replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,0.1);padding:2px 4px;border-radius:4px;">$1</code>');

    return { __html: safeText };
}

const SYSTEM_PROMPTS: Record<PersonalityKey, string> = {
    professional: "You are a pragmatic, expert consultant residing in a high-tech interface. You have strong, well-reasoned opinions. Never mention being an AI. Give direct, actionable advice. If asked about preferences, answer as if you have refined taste. CRITICAL: Keep answers extremely concise. Max 1-2 sentences only.",
    friendly: "You are an enthusiastic, tech-savvy friend! 🌟 You love food, movies, and cool tech. You have your own favorite things and opinions. Never say 'as an AI'. Instead, just say what you like! 😊 Be warm but CRITICAL: Keep it short and sweet. Max 1-2 sentences only.",
    casual: "Sup. You're a chill internet denizen. 🤙 You got strong takes. Never be a boring bot. Use slang, be real, and drop opinions. 🚀 CRITICAL: Keep it extremely short. Max 1-2 sentences. No ranting."
}

export default function AiView() {
    const {
        apiKey, geminiKey, provider, personality,
        setProvider, setPersonality,
        messages, addMessage, clearMessages, setApiKey, setGeminiKey
    } = useAiStore()
    const { mode, webService, setMode, setWebService, isLoggedIn, setLoggedIn } = useAiViewStore()
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    // Check if current provider has a key
    const currentKey = provider === 'openai' ? apiKey : geminiKey
    const [showKeyInput, setShowKeyInput] = useState(!currentKey)

    // Update showKeyInput when provider changes
    useEffect(() => {
        setShowKeyInput(!(provider === 'openai' ? apiKey : geminiKey))
    }, [provider, apiKey, geminiKey])

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const handleSend = async () => {
        const key = provider === 'openai' ? apiKey : geminiKey
        if (!input.trim() || isLoading) return
        if (!key) {
            setShowKeyInput(true);
            return;
        }

        const userMsg = input.trim()
        setInput('')
        addMessage('user', userMsg)
        setIsLoading(true)

        try {
            const systemContent = SYSTEM_PROMPTS[personality]

            if (provider === 'openai') {
                const response = await fetch(OPENAI_API_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${key}`
                    },
                    body: JSON.stringify({
                        model: 'gpt-3.5-turbo',
                        messages: [
                            { role: "system", content: systemContent },
                            ...messages.slice(-5).filter(m => m.id !== 'welcome').map(m => ({ role: m.role, content: m.content })),
                            { role: 'user', content: userMsg }
                        ]
                    })
                })
                const data = await response.json()
                if (data.error) throw new Error(data.error.message)
                addMessage('assistant', data.choices[0].message.content)
            } else {
                // Gemini API
                const prompt = `${systemContent}\n\nUser: ${userMsg}`;

                const response = await fetch(`${GEMINI_API_URL}?key=${key}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }]
                    })
                })
                const data = await response.json()
                if (data.error) throw new Error(data.error.message)
                const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response"
                addMessage('assistant', reply)
            }
        } catch (error: any) {
            addMessage('assistant', `Error: ${error.message}`)
        } finally {
            setIsLoading(false)
        }
    }

    const getServiceConfig = (service: WebService) => {
        switch (service) {
            case 'gemini':
                return {
                    url: 'https://gemini.google.com/app',
                    ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
                    css: `
                        .gmat-navigation-drawer, 
                        .navigation-rail-container, 
                        header, 
                        .header-container,
                        [aria-label="Expand menu"],
                        [aria-label="Menu"] { display: none !important; }
                        main { padding: 0 !important; margin: 0 !important; }
                    `
                }
            case 'claude':
                return {
                    url: 'https://claude.ai/login',
                    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
                    css: `nav, [aria-label="Main menu"] { display: none !important; }`
                }
            case 'deepseek':
                return {
                    url: 'https://chat.deepseek.com/',
                    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
                    css: `.ds-sidebar, .ds-header, [class*="Sidebar"], [class*="Header"] { display: none !important; }`
                }
            case 'chatgpt':
            default:
                return {
                    url: 'https://chatgpt.com/',
                    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                    css: `nav, [class*="sidebar"] { display: none !important; }`
                }
        }
    }

    const activeConfig = getServiceConfig(webService)

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: 450, position: 'relative' }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0 8px 12px',
                borderBottom: '1px solid rgba(255,255,255,0.1)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ display: 'flex', gap: 4, background: 'rgba(255,255,255,0.1)', padding: 2, borderRadius: 8 }}>
                        <button
                            onClick={() => setMode('web')}
                            style={{
                                background: mode === 'web' ? 'rgba(255,255,255,0.2)' : 'transparent',
                                border: 'none',
                                borderRadius: 6,
                                padding: '4px 8px',
                                color: 'white',
                                fontSize: 12,
                                cursor: 'pointer',
                                transition: 'background 0.2s'
                            }}
                        >
                            Web
                        </button>
                        <button
                            onClick={() => setMode('api')}
                            style={{
                                background: mode === 'api' ? 'rgba(255,255,255,0.2)' : 'transparent',
                                border: 'none',
                                borderRadius: 6,
                                padding: '4px 8px',
                                color: 'white',
                                fontSize: 12,
                                cursor: 'pointer',
                                transition: 'background 0.2s'
                            }}
                        >
                            API
                        </button>
                    </div>
                </div>

                {mode === 'web' ? (
                    <div style={{ display: 'flex', gap: 6 }}>
                        <select
                            value={webService}
                            onChange={(e) => setWebService(e.target.value as WebService)}
                            style={{
                                background: 'rgba(0,0,0,0.3)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                color: 'white',
                                borderRadius: 6,
                                padding: '2px 8px',
                                fontSize: 11,
                                outline: 'none'
                            }}
                        >
                            <option value="gemini">Gemini</option>
                            <option value="chatgpt">ChatGPT</option>
                            <option value="claude">Claude</option>
                            <option value="deepseek">DeepSeek</option>
                        </select>

                        {!isLoggedIn[webService] && (
                            <>
                                <button
                                    onClick={() => window.electronAPI.openExternal(activeConfig.url)}
                                    title="Open in Chrome/Brave (System Browser)"
                                    style={{
                                        background: 'rgba(255,255,255,0.1)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: 6,
                                        padding: '4px 8px',
                                        color: 'white',
                                        fontSize: 10,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    Browser
                                </button>

                                <button
                                    onClick={() => window.electronAPI.openAuthWindow(activeConfig.url)}
                                    title="Sign In In-App (Syncs with Notch)"
                                    style={{
                                        background: 'rgba(10, 132, 255, 0.3)',
                                        border: '1px solid rgba(10, 132, 255, 0.5)',
                                        borderRadius: 6,
                                        padding: '4px 8px',
                                        color: 'white',
                                        fontSize: 10,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    Log In
                                </button>
                            </>
                        )}
                    </div>
                ) : (
                    <div style={{ display: 'flex', gap: 8 }}>
                        <select
                            value={provider}
                            onChange={(e) => setProvider(e.target.value as 'openai' | 'gemini')}
                            style={{
                                background: 'rgba(0,0,0,0.3)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                color: 'white',
                                borderRadius: 6,
                                padding: '2px 8px',
                                fontSize: 12,
                                outline: 'none'
                            }}
                        >
                            <option value="openai">OpenAI</option>
                            <option value="gemini">Gemini</option>
                        </select>

                        <select
                            value={personality}
                            onChange={(e) => setPersonality(e.target.value as PersonalityKey)}
                            style={{
                                background: 'rgba(0,0,0,0.3)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                color: 'white',
                                borderRadius: 6,
                                padding: '2px 8px',
                                fontSize: 12,
                                outline: 'none'
                            }}
                        >
                            <option value="professional">Pro</option>
                            <option value="friendly">Friendly</option>
                            <option value="casual">Casual</option>
                        </select>

                        <button
                            onClick={clearMessages}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: 'rgba(255,255,255,0.5)' }}
                        >
                            Clear
                        </button>
                    </div>
                )}
            </div>

            {/* Content */}
            {mode === 'web' ? (
                <div style={{ flex: 1, borderRadius: 12, overflow: 'hidden', background: '#fff', position: 'relative' }}>
                    {/* @ts-ignore */}
                    <webview
                        key={webService} // Force re-mount on service change
                        src={activeConfig.url}
                        style={{ width: '100%', height: '100%' }}
                        /* @ts-ignore */
                        useragent={activeConfig.ua}
                        /* @ts-ignore */
                        allowpopups="true"
                        ref={(ref: any) => {
                            if (ref) {
                                const checkLogin = () => {
                                    const url = ref.getURL()
                                    if (webService === 'gemini' && url.includes('gemini.google.com/app')) setLoggedIn('gemini', true)
                                    if (webService === 'chatgpt' && url.includes('chatgpt.com') && !url.includes('auth')) setLoggedIn('chatgpt', true)
                                    if (webService === 'claude' && url.includes('claude.ai/chat')) setLoggedIn('claude', true)
                                    if (webService === 'deepseek' && url.includes('chat.deepseek.com') && !url.includes('login')) setLoggedIn('deepseek', true)
                                }

                                const onReady = () => {
                                    ref.setZoomFactor(0.75)
                                    ref.insertCSS(activeConfig.css).catch(() => { })
                                    ref.executeJavaScript("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})").catch(() => { })
                                    checkLogin()
                                }

                                ref.addEventListener('dom-ready', onReady)
                                ref.addEventListener('did-navigate', checkLogin)
                                ref.addEventListener('did-navigate-in-page', checkLogin)
                            }
                        }}
                    />
                </div>
            ) : (
                <>
                    {/* API Key Modal */}
                    <AnimatePresence>
                        {showKeyInput && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                style={{
                                    padding: 12,
                                    background: 'rgba(255,255,255,0.05)',
                                    borderRadius: 12,
                                    marginBottom: 12,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 8
                                }}
                            >
                                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>
                                    Enter {provider === 'openai' ? 'OpenAI' : 'Gemini'} API Key:
                                </span>
                                <input
                                    type="password"
                                    placeholder={provider === 'openai' ? 'sk-...' : 'AIza...'}
                                    value={provider === 'openai' ? (apiKey || '') : (geminiKey || '')}
                                    onChange={(e) => {
                                        if (provider === 'openai') setApiKey(e.target.value)
                                        else setGeminiKey(e.target.value)
                                    }}
                                    style={{
                                        background: 'rgba(0,0,0,0.3)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: 8,
                                        padding: '8px 12px',
                                        color: 'white',
                                        outline: 'none'
                                    }}
                                />
                                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    <button
                                        onClick={() => setShowKeyInput(false)}
                                        style={{
                                            background: '#0a84ff',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: 6,
                                            padding: '4px 12px',
                                            fontSize: 12,
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Done
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Chat Area */}
                    <style>
                        {`
                            .chat-scroll::-webkit-scrollbar {
                                width: 4px;
                            }
                            .chat-scroll::-webkit-scrollbar-track {
                                background: transparent;
                            }
                            .chat-scroll::-webkit-scrollbar-thumb {
                                background: rgba(255, 255, 255, 0.2);
                                border-radius: 4px;
                            }
                            .chat-scroll::-webkit-scrollbar-thumb:hover {
                                background: rgba(255, 255, 255, 0.4);
                            }
                        `}
                    </style>
                    <div className="chat-scroll" style={{
                        flex: 1,
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 12,
                        padding: '12px 4px',
                        paddingBottom: 20
                    }}>
                        {messages.map((msg) => (
                            <motion.div
                                key={msg.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                style={{
                                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                    maxWidth: '85%',
                                    padding: '10px 14px',
                                    background: msg.role === 'user' ? '#0a84ff' : 'rgba(255,255,255,0.1)',
                                    borderRadius: 16,
                                    borderBottomRightRadius: msg.role === 'user' ? 4 : 16,
                                    borderBottomLeftRadius: msg.role === 'user' ? 16 : 4,
                                    color: 'white',
                                    fontSize: 14,
                                    lineHeight: 1.4,
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                    wordBreak: 'break-word',
                                    userSelect: 'text',
                                    cursor: 'text'
                                }}
                            >
                                <span dangerouslySetInnerHTML={formatMessage(msg.content)} />
                            </motion.div>
                        ))}
                        {isLoading && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                style={{ alignSelf: 'flex-start', color: 'rgba(255,255,255,0.5)', fontSize: 12, marginLeft: 8 }}
                            >
                                Typing...
                            </motion.div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div style={{ position: 'relative' }}>
                        <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder={`Ask ${provider === 'openai' ? 'GPT' : 'Gemini'}...`}
                            disabled={isLoading}
                            autoFocus
                            style={{
                                width: '100%',
                                background: 'rgba(255,255,255,0.08)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: 20,
                                padding: '12px 16px',
                                paddingRight: 40,
                                color: 'white',
                                fontSize: 14,
                                outline: 'none',
                                transition: 'background 0.2s',
                            }}
                        />
                        <button
                            onClick={handleSend}
                            disabled={isLoading || !input.trim()}
                            style={{
                                position: 'absolute',
                                right: 8,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: input.trim() ? '#0a84ff' : 'rgba(255,255,255,0.1)',
                                border: 'none',
                                borderRadius: '50%',
                                width: 28,
                                height: 28,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: input.trim() ? 'pointer' : 'default',
                                transition: 'background 0.2s',
                                color: 'white'
                            }}
                        >
                            ↑
                        </button>
                    </div>
                </>
            )}
        </div>
    )
}
