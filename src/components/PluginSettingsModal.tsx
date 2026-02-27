
import React from 'react'
import { PluginItem } from '../stores'
import { motion, AnimatePresence } from 'framer-motion'

interface PluginSettingsModalProps {
    plugin: PluginItem
    onClose: () => void
}

export default function PluginSettingsModal({ plugin, onClose }: PluginSettingsModalProps) {
    if (!plugin.settings) return null

    const src = `file://${plugin.path}/${plugin.settings}`

    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(5px)'
        }}>
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                style={{
                    width: '90%',
                    height: '90%',
                    background: '#1e1e1e',
                    borderRadius: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                    border: '1px solid rgba(255,255,255,0.1)'
                }}
            >
                {/* Header */}
                <div style={{
                    padding: '12px 20px',
                    background: 'rgba(255,255,255,0.05)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid rgba(255,255,255,0.1)'
                }}>
                    <span style={{ fontWeight: 600, color: 'white' }}>{plugin.name} Settings</span>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: 'white',
                            fontSize: 18,
                            cursor: 'pointer',
                            opacity: 0.7
                        }}
                    >✕</button>
                </div>

                {/* Iframe */}
                <div style={{ flex: 1, background: 'white' }}>
                    <iframe
                        src={src}
                        style={{ width: '100%', height: '100%', border: 'none' }}
                    />
                </div>
            </motion.div>
        </div>
    )
}
