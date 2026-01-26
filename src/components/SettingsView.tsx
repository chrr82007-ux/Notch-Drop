import { useState } from 'react'
import { useThemeStore, useWidgetStore, widgetInfo, WidgetType } from '../stores'
import { useAiStore, useAiViewStore } from './AiView'

interface SettingsViewProps {
    onClose: () => void
}

type Tab = 'general' | 'appearance' | 'advanced'

export default function SettingsView({ onClose }: SettingsViewProps) {
    const [activeTab, setActiveTab] = useState<Tab>('general')

    // Theme Store
    const {
        theme, setTheme,
        launchAtLogin, setLaunchAtLogin,
        closingBehavior, setClosingBehavior,
        alwaysOnTopAdvanced, setAlwaysOnTopAdvanced,
        reduceMotion, setReduceMotion,
        privacyMode, setPrivacyMode,
        hotkeys,
        notchWidth, setNotchWidth,
        expandedWidth, setExpandedWidth,
        expandedHeight, setExpandedHeight,
        cornerRadius, setCornerRadius,
        padding, setPadding,
        widgetGap, setWidgetGap,
        shadowIntensity, setShadowIntensity,
        textScaling, setTextScaling,
        maxClipboardHistory, setMaxClipboardHistory,
        animationSpeed, setAnimationSpeed,
        customTheme, updateCustomTheme,
        resetSettings
    } = useThemeStore()

    // Widget Store
    const { isWidgetActive, toggleWidget } = useWidgetStore()

    // Safe fallbacks
    const safeCustomTheme = customTheme || {
        bgPrimary: '#1a1a1a',
        bgSecondary: 'rgba(255, 255, 255, 0.1)',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        textPrimary: '#ffffff',
        accentColor: '#0a84ff',
        blurAmount: 40
    }

    // Default hotkeys if missing
    const safeHotkeys = hotkeys || {
        toggleNotch: 'Cmd+N',
        playPause: 'Cmd+Space',
        nextTrack: 'Cmd+Right',
        prevTrack: 'Cmd+Left'
    }

    return (
        <div style={{
            width: 400,
            height: 600, // Increased height for better fit
            display: 'flex',
            flexDirection: 'column',
            background: '#0a0a0b',
            borderRadius: 24,
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)',
            overflow: 'hidden',
        }}>
            {/* Header */}
            <div style={{
                padding: '20px 20px 0 20px',
                background: 'rgba(20, 20, 20, 0.6)',
                backdropFilter: 'blur(10px)',
                zIndex: 10
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 20
                }}>
                    <span style={{ fontSize: 24, fontWeight: 700, color: 'white' }}>Settings</span>
                    <button onClick={onClose} className="icon-btn">✕</button>
                </div>

                {/* Tabs */}
                <div style={{
                    display: 'flex',
                    gap: 8,
                    paddingBottom: 16,
                    borderBottom: '1px solid rgba(255,255,255,0.1)'
                }}>
                    <TabButton active={activeTab === 'general'} onClick={() => setActiveTab('general')} icon="⚙️" label="General" />
                    <TabButton active={activeTab === 'appearance'} onClick={() => setActiveTab('appearance')} icon="🎨" label="Appearance" />
                    <TabButton active={activeTab === 'advanced'} onClick={() => setActiveTab('advanced')} icon="⚡" label="Advanced" />
                </div>
            </div>

            {/* Content Area */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                padding: '20px 20px 60px 20px', // Added proper bottom padding
                display: 'flex',
                flexDirection: 'column',
                gap: 24,
            }}>
                {/* GENERAL TAB */}
                {activeTab === 'general' && (
                    <>
                        <SettingsSection title="Widgets">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {(Object.keys(widgetInfo) as WidgetType[]).filter(t => t !== 'empty').map((type) => (
                                    <SettingsToggle
                                        key={type}
                                        icon={widgetInfo[type].icon}
                                        label={`Show ${widgetInfo[type].displayName}`}
                                        checked={isWidgetActive(type)}
                                        onChange={() => toggleWidget(type)}
                                    />
                                ))}
                            </div>
                        </SettingsSection>

                        <SettingsSection title="Behavior">
                            <SettingsToggle
                                icon="🚀"
                                label="Launch at Start"
                                checked={!!launchAtLogin}
                                onChange={setLaunchAtLogin}
                            />
                            <SettingsToggle
                                icon="🔝"
                                label="Force Over Fullscreen"
                                checked={!!alwaysOnTopAdvanced}
                                onChange={setAlwaysOnTopAdvanced}
                            />
                            <SettingsToggle
                                icon="🚪"
                                label="Strict Closing"
                                checked={closingBehavior === 'toggle'}
                                onChange={(checked) => setClosingBehavior(checked ? 'toggle' : 'auto')}
                            />
                            <SettingsSlider
                                label="Clipboard History"
                                value={maxClipboardHistory || 10}
                                min={5} max={50} step={1} unit=" items"
                                onChange={setMaxClipboardHistory}
                            />
                        </SettingsSection>
                    </>
                )}

                {/* APPEARANCE TAB */}
                {activeTab === 'appearance' && (
                    <>
                        <SettingsSection title="Theme">
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                <ThemeCardCompact name="Frosted" preview="rgba(100,100,100,0.5)" isSelected={theme === 'frosted'} onClick={() => setTheme('frosted')} />
                                <ThemeCardCompact name="Dark" preview="#000000" isSelected={theme === 'dark'} onClick={() => setTheme('dark')} />
                                <ThemeCardCompact name="Sunset" preview="linear-gradient(135deg, #1e0b3a, #ff9d00)" isSelected={theme === 'sunset'} onClick={() => setTheme('sunset')} />
                                <ThemeCardCompact name="Ocean" preview="#0a283c" isSelected={theme === 'ocean'} onClick={() => setTheme('ocean')} />
                                <ThemeCardCompact name="Grey" preview="#4b4b4b" isSelected={theme === 'frosted-grey'} onClick={() => setTheme('frosted-grey')} />
                                <ThemeCardCompact name="Custom" preview={safeCustomTheme.bgPrimary} isSelected={theme === 'custom'} onClick={() => setTheme('custom')} />
                            </div>

                            {theme === 'custom' && (
                                <div style={{ marginTop: 12, padding: 12, background: 'rgba(0,0,0,0.2)', borderRadius: 12 }}>
                                    <SettingsColor label="Background" value={safeCustomTheme.bgPrimary} onChange={(v) => updateCustomTheme({ bgPrimary: v })} />
                                    <SettingsColor label="Secondary BG" value={safeCustomTheme.bgSecondary} onChange={(v) => updateCustomTheme({ bgSecondary: v })} />
                                    <SettingsColor label="Border" value={safeCustomTheme.borderColor} onChange={(v) => updateCustomTheme({ borderColor: v })} />
                                    <SettingsColor label="Text" value={safeCustomTheme.textPrimary} onChange={(v) => updateCustomTheme({ textPrimary: v })} />
                                    <SettingsColor label="Accent" value={safeCustomTheme.accentColor} onChange={(v) => updateCustomTheme({ accentColor: v })} />
                                    <SettingsSlider label="Blur" value={safeCustomTheme.blurAmount} min={0} max={100} onChange={(v) => updateCustomTheme({ blurAmount: v })} />
                                </div>
                            )}
                        </SettingsSection>

                        <SettingsSection title="Accessibility">
                            <SettingsToggle
                                icon="✋"
                                label="Reduce Motion"
                                checked={!!reduceMotion}
                                onChange={setReduceMotion}
                            />
                        </SettingsSection>

                        <SettingsSection title="Visuals">
                            <SettingsSlider label="Notch Width" value={notchWidth} min={150} max={350} onChange={setNotchWidth} />
                            <SettingsSlider label="Corner Radius" value={cornerRadius} min={0} max={50} onChange={setCornerRadius} />
                            <SettingsSlider label="Text Scaling" value={textScaling} min={0.8} max={1.5} step={0.05} unit="x" onChange={setTextScaling} />
                        </SettingsSection>
                    </>
                )}

                {/* ADVANCED TAB */}
                {activeTab === 'advanced' && (
                    <>
                        <AiSettingsSection />

                        <SettingsSection title="Keyboard Shortcuts">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                <HotkeyRow label="Toggle Notch" value={safeHotkeys.toggleNotch} />
                                <HotkeyRow label="Play/Pause" value={safeHotkeys.playPause} />
                                <HotkeyRow label="Next Track" value={safeHotkeys.nextTrack} />
                                <HotkeyRow label="Previous Track" value={safeHotkeys.prevTrack} />
                            </div>
                        </SettingsSection>

                        <SettingsSection title="Privacy">
                            <SettingsToggle
                                icon="🛡️"
                                label="Privacy Mode"
                                checked={!!privacyMode}
                                onChange={setPrivacyMode}
                            />
                            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: -6, marginLeft: 36 }}>
                                Hide sensitive info (Calendar, Notes) when screen sharing.
                            </div>
                        </SettingsSection>

                        <SettingsSection title="Detailed Layout">
                            <SettingsSlider label="Expanded Width" value={expandedWidth} min={300} max={600} onChange={setExpandedWidth} />
                            <SettingsSlider label="Max Height" value={expandedHeight} min={300} max={800} onChange={setExpandedHeight} />
                            <SettingsSlider label="Inner Padding" value={padding} min={0} max={40} onChange={setPadding} />
                            <SettingsSlider label="Widget Gap" value={widgetGap} min={0} max={30} onChange={setWidgetGap} />
                            <SettingsSlider label="Shadow" value={shadowIntensity} min={0} max={1} step={0.05} onChange={setShadowIntensity} />
                            <SettingsSlider label="Animation Speed" value={animationSpeed} min={0.2} max={3} step={0.1} onChange={setAnimationSpeed} />
                        </SettingsSection>

                        <SettingsSection title="System">
                            <button
                                onClick={resetSettings}
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    background: 'rgba(255, 59, 48, 0.15)',
                                    border: '1px solid rgba(255, 59, 48, 0.3)',
                                    borderRadius: 10,
                                    color: '#ff453a',
                                    fontSize: 13,
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                Reset All Settings
                            </button>
                        </SettingsSection>

                        {/* About Section */}
                        <div style={{ padding: '20px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: 0.7 }}>
                            <div style={{ fontSize: 16, fontWeight: 600 }}>NotchDrop</div>
                            <div style={{ fontSize: 13 }}>v1.0.0</div>
                            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>Check for Updates</div>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

// --- Helper Components ---

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: string, label: string }) {
    return (
        <button
            onClick={onClick}
            style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: 99,
                background: active ? 'rgba(255, 255, 255, 0.15)' : 'transparent',
                border: 'none',
                color: active ? 'white' : 'rgba(255, 255, 255, 0.5)',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                transition: 'all 0.2s',
            }}
        >
            <span>{icon}</span> {label}
        </button>
    )
}

function SettingsSection({ title, children }: { title: string, children: React.ReactNode }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255, 255, 255, 0.6)', marginLeft: 4 }}>
                {title}
            </span>
            <div style={{
                padding: 16,
                background: 'rgba(255, 255, 255, 0.05)',
                borderRadius: 16,
                border: '1px solid rgba(255, 255, 255, 0.05)',
                display: 'flex',
                flexDirection: 'column',
                gap: 16
            }}>
                {children}
            </div>
        </div>
    )
}

function SettingsToggle({ icon, label, checked, onChange }: { icon: string, label: string, checked: boolean, onChange: (v: boolean) => void }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 18, width: 20, textAlign: 'center' }}>{icon}</span>
                <span style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255, 255, 255, 0.9)' }}>{label}</span>
            </div>
            <div
                onClick={() => onChange(!checked)}
                style={{
                    width: 44,
                    height: 24,
                    borderRadius: 12,
                    background: checked ? '#32d74b' : 'rgba(255,255,255,0.2)',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                }}
            >
                <div style={{
                    position: 'absolute',
                    top: 2,
                    left: checked ? 22 : 2,
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    background: 'white',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                    transition: 'left 0.2s'
                }} />
            </div>
        </div>
    )
}

function ThemeCardCompact({ name, preview, isSelected, onClick }: { name: string, preview: string, isSelected: boolean, onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                padding: 10,
                background: isSelected ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.03)',
                borderRadius: 12,
                border: isSelected ? '1px solid white' : '1px solid transparent',
                cursor: 'pointer',
                textAlign: 'center'
            }}
        >
            <div style={{ width: '100%', height: 40, borderRadius: 8, background: preview, border: '1px solid rgba(255,255,255,0.1)' }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: 'white' }}>{name}</span>
        </button>
    )
}

function HotkeyRow({ label, value }: { label: string, value: string }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
            <span style={{ color: 'rgba(255,255,255,0.7)' }}>{label}</span>
            <span style={{
                padding: '4px 8px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: 6,
                fontFamily: 'monospace',
                fontSize: 12,
                color: 'white'
            }}>
                {value}
            </span>
        </div>
    )
}

function SettingsSlider({ label, value, min, max, step = 1, unit = '', onChange }: { label: string, value: number, min: number, max: number, step?: number, unit?: string, onChange: (v: number) => void }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'rgba(255,255,255,0.7)' }}>{label}</span>
                <span style={{ color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>{Math.round(value * 100) / 100}{unit}</span>
            </div>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                style={{
                    width: '100%',
                    accentColor: 'white'
                }}
            />
        </div>
    )
}

function SettingsColor({ label, value, onChange }: { label: string, value: string, onChange: (v: string) => void }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0' }}>
            <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>{label}</span>
            <input type="color" value={value} onChange={(e) => onChange(e.target.value)} style={{ background: 'none', border: 'none', height: 24, width: 24 }} />
        </div>
    )
}

function AiSettingsSection() {
    const { apiKey, setApiKey, geminiKey, setGeminiKey } = useAiStore()
    const { isLoggedIn, setLoggedIn } = useAiViewStore()

    const services: { id: 'gemini' | 'chatgpt' | 'claude' | 'deepseek', name: string }[] = [
        { id: 'gemini', name: 'Gemini' },
        { id: 'chatgpt', name: 'ChatGPT' },
        { id: 'claude', name: 'Claude' },
        { id: 'deepseek', name: 'DeepSeek' }
    ]

    return (
        <SettingsSection title="AI Management">
            {/* API Keys */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>OpenAI API Key:</span>
                    <input
                        type="password"
                        value={apiKey || ''}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="sk-..."
                        style={{
                            background: 'rgba(0,0,0,0.3)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: 8,
                            padding: '8px 12px',
                            color: 'white',
                            fontSize: 13,
                            outline: 'none'
                        }}
                    />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Gemini API Key:</span>
                    <input
                        type="password"
                        value={geminiKey || ''}
                        onChange={(e) => setGeminiKey(e.target.value)}
                        placeholder="AIza..."
                        style={{
                            background: 'rgba(0,0,0,0.3)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: 8,
                            padding: '8px 12px',
                            color: 'white',
                            fontSize: 13,
                            outline: 'none'
                        }}
                    />
                </div>
            </div>

            <div style={{ height: 1, background: 'rgba(255,255,255,0.1)', margin: '4px 0' }} />

            {/* Web Sessions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {services.map(s => (
                    <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{
                                width: 8, height: 8, borderRadius: '50%',
                                background: isLoggedIn[s.id] ? '#32d74b' : 'rgba(255,255,255,0.2)'
                            }} />
                            <span style={{ fontSize: 13, fontWeight: 500, color: 'white' }}>{s.name}</span>
                        </div>
                        {isLoggedIn[s.id] && (
                            <button
                                onClick={() => setLoggedIn(s.id, false)}
                                style={{
                                    background: 'rgba(255,255,255,0.1)',
                                    border: 'none',
                                    borderRadius: 6,
                                    padding: '4px 10px',
                                    color: 'white',
                                    fontSize: 11,
                                    cursor: 'pointer'
                                }}
                            >
                                Log Out
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </SettingsSection>
    )
}
