import { useState, useCallback } from 'react'
import { useFileTrayStore } from '../stores'

export default function TrayView() {
    const { files, addFiles, removeFile, clearFiles } = useFileTrayStore()
    const [isDragOver, setIsDragOver] = useState(false)

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragOver(true)
    }, [])

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragOver(false)
    }, [])

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragOver(false)

        const droppedFiles = Array.from(e.dataTransfer.files)
        const paths = droppedFiles.map(f => (f as any).path).filter(Boolean)
        if (paths.length > 0) {
            addFiles(paths)
        }
    }, [addFiles])

    const handleOpenInExplorer = useCallback((path: string) => {
        if (window.electronAPI) {
            window.electronAPI.openInExplorer(path)
        }
    }, [])

    const handleCopyToClipboard = useCallback(async () => {
        if (files.length === 0) return

        const fileList = files.map(f => f.path).join('\n')
        try {
            await navigator.clipboard.writeText(fileList)
        } catch { }
    }, [files])

    return (
        <div style={{ display: 'flex', gap: 12 }}>
            {/* File Drop Zone */}
            <div
                className={`drop-zone ${isDragOver ? 'active' : ''}`}
                style={{
                    flex: 1,
                    minHeight: 100,
                    display: 'flex',
                    flexDirection: 'column',
                    padding: 8,
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                {files.length === 0 ? (
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                    }}>
                        <span style={{ fontSize: 24, opacity: 0.4 }}>📄</span>
                        <span style={{
                            fontSize: 12,
                            color: 'rgba(255, 255, 255, 0.4)',
                        }}>
                            Drop files here
                        </span>
                    </div>
                ) : (
                    <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 8,
                        overflowY: 'auto',
                        maxHeight: 150,
                    }}>
                        {files.map(file => (
                            <FileItem
                                key={file.path}
                                name={file.name}
                                path={file.path}
                                onRemove={() => removeFile(file.path)}
                                onOpen={() => handleOpenInExplorer(file.path)}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Share Button (replaces AirDrop) */}
            <ShareButton
                files={files}
                onCopyPaths={handleCopyToClipboard}
                onOpenFirst={() => files[0] && handleOpenInExplorer(files[0].path)}
                onClearAll={clearFiles}
            />
        </div>
    )
}

interface FileItemProps {
    name: string
    path: string
    onRemove: () => void
    onOpen: () => void
}

function FileItem({ name, path, onRemove, onOpen }: FileItemProps) {
    const [isHovered, setIsHovered] = useState(false)

    // Get file extension for icon
    const ext = name.split('.').pop()?.toLowerCase() || ''
    const icon = getFileIcon(ext)

    return (
        <div
            className="file-item"
            draggable={true}
            onDragStart={(e) => {
                e.preventDefault()
                if (window.electronAPI && (window.electronAPI as any).startDrag) {
                    (window.electronAPI as any).startDrag(path)
                }
            }}
            onDragEnd={() => {
                // "Take it out" behavior: Remove from tray after dragging
                onRemove()
            }}
            style={{
                position: 'relative',
                cursor: 'pointer',
                width: 60,
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={onOpen}
            title={path}
        >
            <span style={{ fontSize: 24 }}>{icon}</span>
            <span style={{
                fontSize: 10,
                color: 'rgba(255, 255, 255, 0.7)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                width: '100%',
                textAlign: 'center',
            }}>
                {name}
            </span>

            {isHovered && (
                <button
                    onClick={(e) => {
                        e.stopPropagation()
                        onRemove()
                    }}
                    style={{
                        position: 'absolute',
                        top: -4,
                        right: -4,
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        background: 'rgba(0, 0, 0, 0.6)',
                        color: 'white',
                        fontSize: 8,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    ✕
                </button>
            )}
        </div>
    )
}

interface ShareButtonProps {
    files: { path: string; name: string }[]
    onCopyPaths: () => void
    onOpenFirst: () => void
    onClearAll: () => void
}

function ShareButton({ files, onCopyPaths, onOpenFirst, onClearAll }: ShareButtonProps) {
    const [showMenu, setShowMenu] = useState(false)
    const hasFiles = files.length > 0

    return (
        <div style={{ position: 'relative' }}>
            <button
                onClick={() => hasFiles && setShowMenu(!showMenu)}
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    width: 80,
                    height: 100,
                    borderRadius: 16,
                    background: hasFiles
                        ? 'rgba(255, 255, 255, 0.12)'
                        : 'rgba(255, 255, 255, 0.05)',
                    opacity: hasFiles ? 1 : 0.5,
                    cursor: hasFiles ? 'pointer' : 'not-allowed',
                    transition: 'background 0.15s',
                }}
                title={hasFiles ? 'Share options' : 'Drop files first'}
            >
                <span style={{ fontSize: 28 }}>📤</span>
                <span style={{
                    fontSize: 12,
                    fontWeight: 500,
                    color: 'rgba(255, 255, 255, 0.8)',
                }}>
                    Share
                </span>
            </button>

            {showMenu && (
                <>
                    <div
                        style={{ position: 'fixed', inset: 0, zIndex: 10 }}
                        onClick={() => setShowMenu(false)}
                    />
                    <div style={{
                        position: 'absolute',
                        top: '100%',
                        right: 0,
                        marginTop: 8,
                        background: 'rgba(30, 30, 30, 0.95)',
                        backdropFilter: 'blur(20px)',
                        borderRadius: 12,
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        padding: 4,
                        minWidth: 160,
                        zIndex: 20,
                    }}>
                        <MenuButton
                            icon="📋"
                            label="Copy Paths"
                            onClick={() => { onCopyPaths(); setShowMenu(false) }}
                        />
                        <MenuButton
                            icon="📂"
                            label="Open in Explorer"
                            onClick={() => { onOpenFirst(); setShowMenu(false) }}
                        />
                        <div style={{
                            height: 1,
                            background: 'rgba(255, 255, 255, 0.1)',
                            margin: '4px 0',
                        }} />
                        <MenuButton
                            icon="🗑️"
                            label="Clear All"
                            onClick={() => { onClearAll(); setShowMenu(false) }}
                            danger
                        />
                    </div>
                </>
            )}
        </div>
    )
}

interface MenuButtonProps {
    icon: string
    label: string
    onClick: () => void
    danger?: boolean
}

function MenuButton({ icon, label, onClick, danger }: MenuButtonProps) {
    return (
        <button
            onClick={onClick}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                width: '100%',
                padding: '8px 12px',
                borderRadius: 8,
                background: 'transparent',
                color: danger ? '#ff453a' : 'white',
                fontSize: 13,
                textAlign: 'left',
            }}
        >
            <span>{icon}</span>
            <span>{label}</span>
        </button>
    )
}

function getFileIcon(ext: string): string {
    const iconMap: Record<string, string> = {
        // Images
        png: '🖼️', jpg: '🖼️', jpeg: '🖼️', gif: '🖼️', svg: '🖼️', webp: '🖼️',
        // Documents
        pdf: '📕', doc: '📄', docx: '📄', txt: '📝', md: '📝',
        // Code
        js: '📜', ts: '📜', jsx: '📜', tsx: '📜', html: '🌐', css: '🎨',
        // Data
        json: '📊', xml: '📊', csv: '📊', xlsx: '📊',
        // Archives
        zip: '📦', rar: '📦', '7z': '📦', tar: '📦',
        // Media
        mp3: '🎵', wav: '🎵', mp4: '🎬', mov: '🎬', avi: '🎬',
        // Executables
        exe: '⚙️', msi: '⚙️', bat: '⚙️',
    }
    return iconMap[ext] || '📄'
}
