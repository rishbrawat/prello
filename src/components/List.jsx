import { useState } from 'react'
import Card from './Card'
import { Dots, Plus, Copy, Trash, Sort, ChevDown, ChevRight, Sparkle } from './Icons'

export default function List({
    list, labelColors, priorityColors,
    onDelete, onUpdateTitle, onDuplicate, onToggleCollapse, onSort,
    onAddCard, onUpdateCard, onDeleteCard, onDuplicateCard, onArchiveCard,
    onCardDragStart, onCardDragOver, onCardDrop, onCardDragEnd, dragState,
}) {
    const [editTitle, setEditTitle] = useState(false)
    const [titleVal, setTitleVal] = useState(list.title)
    const [adding, setAdding] = useState(false)
    const [cardTitle, setCardTitle] = useState('')
    const [menu, setMenu] = useState(false)
    const [sortMenu, setSortMenu] = useState(false)

    function submitTitle(e) {
        e.preventDefault()
        if (titleVal.trim()) onUpdateTitle(titleVal.trim())
        else setTitleVal(list.title)
        setEditTitle(false)
    }

    function submitCard(e) {
        e.preventDefault()
        if (cardTitle.trim()) { onAddCard(cardTitle.trim()); setCardTitle(''); setAdding(false) }
    }

    function dropOnEmpty(e) { e.preventDefault(); onCardDragOver(list.cards.length); onCardDrop() }

    function isDropAt(i) {
        return dragState && dragState.to === list.id && dragState.idx === i &&
            !(dragState.from === list.id && dragState.cardId === list.cards[i]?.id)
    }

    return (
        <div className="list-col w-[280px] flex flex-col" style={{ maxHeight: 'calc(100vh - 110px)' }}>
            <div className="list-accent" style={{ background: list.accent || 'var(--accent)' }} />
            <div className="flex items-center justify-between px-3.5 pt-3 pb-1.5">
                {editTitle ? (
                    <form onSubmit={submitTitle} className="flex-1">
                        <input autoFocus value={titleVal} onChange={e => setTitleVal(e.target.value)} onBlur={submitTitle} className="inp text-sm font-semibold" style={{ padding: '3px 8px' }} />
                    </form>
                ) : (
                    <div className="flex items-center gap-1.5 flex-1 min-w-0 cursor-pointer" onClick={() => setEditTitle(true)}>
                        <button className="btn-i" style={{ width: 22, height: 22 }} onClick={e => { e.stopPropagation(); onToggleCollapse() }}>
                            {list.collapsed ? <ChevRight s={13} /> : <ChevDown s={13} />}
                        </button>
                        <h2 className="text-sm font-semibold truncate" style={{ color: 'var(--tx2)' }}>{list.title}</h2>
                    </div>
                )}
                <div className="flex items-center gap-1">
                    <span className="badge">{list.cards.length}</span>
                    <div className="relative">
                        <button className="btn-i" style={{ width: 26, height: 26 }} onClick={() => { setMenu(!menu); setSortMenu(false) }}><Dots s={14} /></button>
                        {menu && (
                            <>
                                <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
                                <div className="popup">
                                    <button className="popup-item" onClick={() => { onDuplicate(); setMenu(false) }}><Copy s={13} /> Duplicate</button>
                                    <div className="relative">
                                        <button className="popup-item" onClick={() => setSortMenu(!sortMenu)}><Sort s={13} /> Sort cards</button>
                                        {sortMenu && (
                                            <div className="popup" style={{ left: '100%', top: 0, right: 'auto', marginLeft: 4 }}>
                                                {['priority', 'due', 'title', 'created'].map(by => (
                                                    <button key={by} className="popup-item" onClick={() => { onSort(by); setMenu(false); setSortMenu(false) }}>
                                                        By {by}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div style={{ borderTop: '1px solid var(--border)', margin: '2px 0' }} />
                                    <button className="popup-item" style={{ color: 'var(--danger)' }} onClick={() => { onDelete(); setMenu(false) }}><Trash s={13} /> Delete</button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {!list.collapsed && (
                <>
                    <div className="flex-1 overflow-y-auto px-2.5 pb-1 flex flex-col gap-1" style={{ minHeight: 60 }}
                        onDragOver={e => { e.preventDefault(); e.stopPropagation(); onCardDragOver(list.cards.length) }}
                        onDrop={dropOnEmpty}>
                        {list.cards.length === 0 && !dragState && (
                            <div className="empty-state">
                                <Sparkle s={20} />
                                <span className="mt-1.5">No cards yet</span>
                            </div>
                        )}
                        {list.cards.length === 0 && dragState && dragState.cardId && (
                            <div className="flex-1 flex items-center justify-center rounded-lg" style={{ border: '2px dashed var(--accent)', background: 'var(--accent-s)', minHeight: 50 }}>
                                <span style={{ color: 'var(--accent)', fontSize: 12, fontWeight: 500 }}>Drop here</span>
                            </div>
                        )}
                        {list.cards.map((card, i) => (
                            <div key={card.id}>
                                {isDropAt(i) && <div className="drop-line" />}
                                <Card card={card} labelColors={labelColors} priorityColors={priorityColors}
                                    onUpdate={u => onUpdateCard(card.id, u)}
                                    onDelete={() => onDeleteCard(card.id)}
                                    onDuplicate={() => onDuplicateCard(card.id)}
                                    onArchive={() => onArchiveCard(card.id)}
                                    onDragStart={() => onCardDragStart(card.id)}
                                    onDragOver={() => onCardDragOver(i)}
                                    onDrop={onCardDrop}
                                    onDragEnd={onCardDragEnd}
                                    isDragging={dragState?.cardId === card.id} />
                            </div>
                        ))}
                        {list.cards.length > 0 && dragState?.to === list.id && dragState?.idx === list.cards.length && <div className="drop-line" />}
                    </div>

                    <div className="px-2.5 pb-2.5 pt-1">
                        {adding ? (
                            <form onSubmit={submitCard} className="flex flex-col gap-2">
                                <textarea autoFocus value={cardTitle} onChange={e => setCardTitle(e.target.value)}
                                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitCard(e) } }}
                                    placeholder="What needs to be done?" rows={2} className="inp" style={{ resize: 'none' }} />
                                <div className="flex gap-2">
                                    <button type="submit" className="btn-p"><Plus s={13} />Add</button>
                                    <button type="button" onClick={() => { setAdding(false); setCardTitle('') }} className="btn-g">Cancel</button>
                                </div>
                            </form>
                        ) : (
                            <button onClick={() => setAdding(true)} className="btn-g w-full justify-center" style={{ padding: 8, borderRadius: 8 }}>
                                <Plus s={13} /> Add card
                            </button>
                        )}
                    </div>
                </>
            )}
        </div>
    )
}
