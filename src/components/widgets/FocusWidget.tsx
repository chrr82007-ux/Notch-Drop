import { useFocusStore } from '../../stores'
import { motion } from 'framer-motion'

export default function FocusWidget({ size = 'small' }: { size?: 'small' | 'medium' }) {
    const { isFocusMode, toggleFocusMode } = useFocusStore()
    const isSmall = size === 'small'

    return (
        <div
            className="widget-card"
            onClick={toggleFocusMode}
            style={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                position: 'relative',
                background: isFocusMode ? 'rgba(10, 132, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                border: isFocusMode ? '1px solid rgba(10, 132, 255, 0.3)' : '1px solid rgba(255, 255, 255, 0.1)',
                overflow: 'hidden',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
        >
            <motion.div
                animate={{
                    scale: isFocusMode ? 1.1 : 1,
                    rotate: isFocusMode ? 0 : -20
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                style={{
                    fontSize: isSmall ? 32 : 48,
                    filter: isFocusMode ? 'drop-shadow(0 0 15px rgba(10, 132, 255, 0.8))' : 'none',
                    opacity: isFocusMode ? 1 : 0.6,
                    zIndex: 2
                }}
            >
                {isFocusMode ? '🌙' : '🌑'}
            </motion.div>

            {!isSmall && (
                <div style={{
                    position: 'absolute',
                    bottom: 12,
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: isFocusMode ? '#0a84ff' : 'rgba(255,255,255,0.4)'
                }}>
                    Focus {isFocusMode ? 'On' : 'Off'}
                </div>
            )}

            {isFocusMode && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'radial-gradient(circle at center, rgba(10, 132, 255, 0.1) 0%, transparent 70%)',
                        zIndex: 1
                    }}
                />
            )}
        </div>
    )
}
