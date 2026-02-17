import { useState } from 'react'
import { Search, Dots, Sun, Moon, Undo, Redo, Filter, Layers, Palette, Archive, Download, Upload, X, Plus, Trash } from './Icons'

const BGS = [
    { id: 'default', label: 'Paper', color: null },
    { id: 'snow', label: 'Snow', color: '#ffffff' },
    { id: 'warm', label: 'Warm', color: '#faf5f0' },
    { id: 'ocean', label: 'Ocean', color: '#e8f1fc' },
    { id: 'sage', label: 'Sage', color: '#ecf5ef' },
    { id: 'lavender', label: 'Lavender', color: '#f0ecf8' },
    { id: 'midnight', label: 'Night', color: '#1e1e2e' },
    { id: 'charcoal', label: 'Charcoal', color: '#2a2a3a' },
]

export default function Header({
    boardTitle, onBoardTitleChange,
    boards, activeBoardId, onSwitchBoard, onAddBoard, onDeleteBoard,
    searchQuery, onSearchChange,
    darkMode, onToggleDark,
    canUndo, canRedo, onUndo, onRedo,
    onExport, onImportFile,
    onToggleArchive, onToggleFilters, showFilters,
    background, onBackgroundChange,
}) {
    const [editTitle, setEditTitle] = useState(false)
    const [titleVal, setTitleVal] = useState(boardTitle)
    const [showMenu, setShowMenu] = useState(false)
    const [showBoards, setShowBoards] = useState(false)
    const [showBg, setShowBg] = useState(false)
    const [newBoard, setNewBoard] = useState('')

    function submitTitle(e) {
        e.preventDefault()
        if (titleVal.trim()) onBoardTitleChange(titleVal.trim())
        else setTitleVal(boardTitle)
        setEditTitle(false)
    }

    function handleAddBoard(e) {
        e.preventDefault()
        if (newBoard.trim()) { onAddBoard(newBoard.trim()); setNewBoard('') }
    }

    return (
        <header className="header-bar flex items-center justify-between px-5 py-2.5 shrink-0 gap-3">
            <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm text-white shrink-0" style={{ background: 'var(--accent)' }}>P</div>
                {editTitle ? (
                    <form onSubmit={submitTitle}>
                        <input autoFocus value={titleVal} onChange={e => setTitleVal(e.target.value)} onBlur={submitTitle}
                            className="inp font-semibold" style={{ width: 200, fontSize: 14, padding: '3px 8px' }} />
                    </form>
                ) : (
                    <h1 onClick={() => setEditTitle(true)} className="font-semibold text-sm cursor-pointer truncate" style={{ color: 'var(--tx)' }}>{boardTitle}</h1>
                )}
            </div>

            <div className="flex items-center gap-1.5">
                <div className="relative mr-1">
                    <div className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--tx4)' }}><Search s={14} /></div>
                    <input value={searchQuery} onChange={e => onSearchChange(e.target.value)} placeholder="Search..." className="search-box" />
                </div>

                <div className="relative">
                    <button className={`btn-i ${showBoards ? 'active' : ''}`} title="Boards" onClick={() => { setShowBoards(!showBoards); setShowMenu(false); setShowBg(false) }}><Layers s={15} /></button>
                    {showBoards && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setShowBoards(false)} />
                            <div className="popup" style={{ right: 'auto', left: 0, width: 220 }}>
                                {boards.map(b => (
                                    <div key={b.id} className="flex items-center gap-1">
                                        <button className="popup-item flex-1" style={{ fontWeight: b.id === activeBoardId ? 600 : 400, color: b.id === activeBoardId ? 'var(--accent)' : 'var(--tx2)' }}
                                            onClick={() => { onSwitchBoard(b.id); setShowBoards(false) }}>{b.title}</button>
                                        {boards.length > 1 && <button className="btn-i" style={{ width: 24, height: 24 }} onClick={() => onDeleteBoard(b.id)}><X s={12} /></button>}
                                    </div>
                                ))}
                                <div style={{ borderTop: '1px solid var(--border)', margin: '4px 0' }} />
                                <form onSubmit={handleAddBoard} className="flex gap-1 px-2 pb-1">
                                    <input value={newBoard} onChange={e => setNewBoard(e.target.value)} placeholder="New board..." className="inp" style={{ fontSize: 12, padding: '4px 8px' }} />
                                    <button type="submit" className="btn-p" style={{ padding: '4px 8px', fontSize: 12 }}><Plus s={12} /></button>
                                </form>
                            </div>
                        </>
                    )}
                </div>

                <button className={`btn-i ${showFilters ? 'active' : ''}`} title="Filters (F)" onClick={onToggleFilters}><Filter s={15} /></button>
                <button className="btn-i" title="Undo (Ctrl+Z)" onClick={onUndo} style={{ opacity: canUndo ? 1 : 0.35 }}><Undo s={15} /></button>
                <button className="btn-i" title="Redo (Ctrl+Y)" onClick={onRedo} style={{ opacity: canRedo ? 1 : 0.35 }}><Redo s={15} /></button>

                <div className="relative">
                    <button className={`btn-i ${showBg ? 'active' : ''}`} title="Background" onClick={() => { setShowBg(!showBg); setShowMenu(false); setShowBoards(false) }}><Palette s={15} /></button>
                    {showBg && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setShowBg(false)} />
                            <div className="popup" style={{ width: 200, padding: 10 }}>
                                <p className="section-label mb-2">Board Background</p>
                                <div className="flex flex-wrap gap-2">
                                    {BGS.map(bg => (
                                        <button key={bg.id} className={`bg-swatch ${background === bg.id ? 'active' : ''}`}
                                            style={{ background: bg.color || 'var(--bg)' }}
                                            title={bg.label}
                                            onClick={() => { onBackgroundChange(bg.id); setShowBg(false) }} />
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="relative">
                    <button className={`btn-i ${showMenu ? 'active' : ''}`} title="More" onClick={() => { setShowMenu(!showMenu); setShowBoards(false); setShowBg(false) }}><Dots s={15} /></button>
                    {showMenu && (
                        <>
                            <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                            <div className="popup">
                                <button className="popup-item" onClick={() => { onToggleArchive(); setShowMenu(false) }}><Archive s={14} /> Archive</button>
                                <button className="popup-item" onClick={() => { onExport(); setShowMenu(false) }}><Download s={14} /> Export JSON</button>
                                <label className="popup-item" style={{ cursor: 'pointer' }}>
                                    <Upload s={14} /> Import JSON
                                    <input type="file" accept=".json" onChange={e => { onImportFile(e); setShowMenu(false) }} style={{ display: 'none' }} />
                                </label>
                            </div>
                        </>
                    )}
                </div>

                <button className="btn-i" title="Toggle theme" onClick={onToggleDark}>
                    {darkMode ? <Sun s={15} /> : <Moon s={15} />}
                </button>
            </div>
        </header>
    )
}
