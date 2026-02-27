import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface DropdownOption {
    value: string
    label: string
}

interface DropdownProps {
    options: DropdownOption[]
    value: string
    onChange: (value: string) => void
    width?: number | string
    className?: string
}

export default function Dropdown({ options, value, onChange, width = 120 }: DropdownProps) {
    const [isOpen, setIsOpen] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)

    const selectedFormat = options.find(o => o.value === value)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    return (
        <div
            ref={containerRef}
            style={{ position: 'relative', width }}
        >
            <motion.button
                whileHover={{ backgroundColor: 'rgba(255,255,255,0.15)' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: isOpen ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    padding: '6px 10px',
                    color: 'white',
                    fontSize: 12,
                    cursor: 'pointer',
                    outline: 'none',
                    transition: 'background 0.2s',
                    textAlign: 'left'
                }}
            >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {selectedFormat?.label || value}
                </span>
                <motion.svg
                    width="10"
                    height="6"
                    viewBox="0 0 10 6"
                    fill="none"
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ marginLeft: 8, flexShrink: 0, opacity: 0.7 }}
                >
                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </motion.svg>
            </motion.button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -5, scale: 0.95 }}
                        animate={{ opacity: 1, y: 4, scale: 1 }}
                        exit={{ opacity: 0, y: -5, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        style={{
                            position: 'absolute',
                            top: '100%',
                            left: 0,
                            right: 0,
                            background: 'rgba(30,30,35,0.95)',
                            backdropFilter: 'blur(20px)',
                            border: '1px solid rgba(255,255,255,0.15)',
                            borderRadius: 10,
                            padding: 4,
                            zIndex: 100,
                            boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
                            overflow: 'hidden',
                            maxHeight: 200,
                            overflowY: 'auto'
                        }}
                    >
                        {options.map((option) => (
                            <motion.button
                                key={option.value}
                                onClick={() => {
                                    onChange(option.value)
                                    setIsOpen(false)
                                }}
                                whileHover={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
                                style={{
                                    width: '100%',
                                    textAlign: 'left',
                                    padding: '6px 10px',
                                    fontSize: 12,
                                    color: 'white',
                                    background: 'transparent',
                                    borderRadius: 6,
                                    border: 'none',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between'
                                }}
                            >
                                {option.label}
                                {value === option.value && (
                                    <span style={{ color: '#0a84ff' }}>✓</span>
                                )}
                            </motion.button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
