import { useNoteStore } from '../../stores'

export default function NoteWidget() {
    const { content, setContent } = useNoteStore()

    return (
        <div className="widget-card" style={{ padding: 0, overflow: 'hidden', height: '100%' }}>
            <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 700, opacity: 0.5 }}>QUICK NOTE</span>
                <span style={{ fontSize: 12, opacity: 0.3 }}>{content.length > 0 ? `${content.length} chars` : 'empty'}</span>
            </div>
            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Type something..."
                spellCheck={false}
                style={{
                    width: '100%',
                    height: 'calc(100% - 38px)',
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
    )
}
