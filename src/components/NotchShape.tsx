import { motion } from 'framer-motion'
import { useThemeStore } from '../stores'

interface NotchShapeProps {
    isExpanded: boolean
    cornerRadius: number
}

export default function NotchShape({ cornerRadius }: NotchShapeProps) {
    const { theme, shadowIntensity } = useThemeStore()
    const isFrosted = theme === 'frosted' || theme === 'frosted-grey'

    const bottomRadius = cornerRadius

    return (
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
            {/* Main Background with iOS Liquid Glass effect */}
            <motion.div
                animate={{
                    borderRadius: `4px 4px ${bottomRadius}px ${bottomRadius}px`,
                }}
                transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                style={{
                    position: 'absolute',
                    inset: 0,
                    overflow: 'hidden',
                }}
            >
                {/* Content Layer */}
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        backdropFilter: `blur(var(--blur-amount)) saturate(180%) ${isFrosted ? 'brightness(1.1)' : ''}`,
                        WebkitBackdropFilter: `blur(var(--blur-amount)) saturate(180%) ${isFrosted ? 'brightness(1.1)' : ''}`,
                        background: 'var(--bg-primary)',
                        borderRadius: 'inherit',
                    }}
                />

                {/* Subtle gradient overlay for depth */}
                {isFrosted && (
                    <div
                        style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 40%, rgba(0,0,0,0.1) 100%)',
                            borderRadius: 'inherit',
                            pointerEvents: 'none',
                        }}
                    />
                )}

                {/* Noise texture for glass authenticity */}
                {isFrosted && (
                    <div
                        style={{
                            position: 'absolute',
                            inset: 0,
                            opacity: 0.025,
                            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
                            borderRadius: 'inherit',
                            pointerEvents: 'none',
                        }}
                    />
                )}
            </motion.div>

            {/* Inner highlight - top edge glow */}
            <motion.div
                animate={{
                    borderRadius: `4px 4px ${bottomRadius}px ${bottomRadius}px`,
                }}
                style={{
                    position: 'absolute',
                    inset: 0,
                    boxShadow: isFrosted
                        ? 'inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 -1px 0 rgba(0, 0, 0, 0.15)'
                        : 'inset 0 1px 0 rgba(255, 255, 255, 0.05)',
                    borderRadius: 'inherit',
                    pointerEvents: 'none',
                }}
            />

            {/* Border */}
            <motion.div
                animate={{
                    borderRadius: `4px 4px ${bottomRadius}px ${bottomRadius}px`,
                }}
                style={{
                    position: 'absolute',
                    inset: 0,
                    border: '1px solid var(--border-color)',
                    borderRadius: 'inherit',
                    pointerEvents: 'none',
                }}
            />

            {/* Drop shadow */}
            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    boxShadow: isFrosted
                        ? `0 8px 40px rgba(0, 0, 0, ${shadowIntensity}), 0 2px 10px rgba(0, 0, 0, ${shadowIntensity * 0.75})`
                        : `0 4px 20px rgba(0, 0, 0, ${shadowIntensity * 1.25})`,
                    borderRadius: 'inherit',
                    pointerEvents: 'none',
                    zIndex: -1,
                }}
            />
        </div>
    )
}
