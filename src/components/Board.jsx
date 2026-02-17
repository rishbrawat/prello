import { useState } from 'react'
import List from './List'
import Confetti from './Confetti'
import { Plus } from './Icons'

const BG_MAP = {
    default: null, snow: '#ffffff', warm: '#faf5f0',
    ocean: '#e8f1fc', sage: '#ecf5ef', lavender: '#f0ecf8',
    midnight: '#1e1e2e', charcoal: '#2a2a3a',
}

export default function Board({
    lists, labelColors, priorityColors,
    onAddList, onDeleteList, onUpdateListTitle, onDuplicateList,
    onToggleCollapse, onSortList,
    onAddCard, onUpdateCard, onDeleteCard, onDuplicateCard, onArchiveCard,
    onMoveCard, onMoveList, background,
    confettiActive, onConfettiDone,
}) {
    const [adding, setAdding] = useState(false)
    const [title, setTitle] = useState('')
    const [dragState, setDragState] = useState(null)
    const [listDrag, setListDrag] = useState(null)

    function submitList(e) {
        e.preventDefault()
        if (title.trim()) { onAddList(title.trim()); setTitle(''); setAdding(false) }
    }

    function cardDragStart(listId, cardId) { setDragState({ from: listId, cardId, to: null, idx: null }) }
    function cardDragOver(listId, idx) { if (dragState) setDragState(p => ({ ...p, to: listId, idx })) }
    function cardDrop() {
        if (dragState?.to != null && dragState.idx != null) onMoveCard(dragState.from, dragState.to, dragState.cardId, dragState.idx)
        setDragState(null)
    }
    function cardDragEnd() { setDragState(null) }

    function listDragStart(i) { setListDrag({ from: i, to: null }) }
    function listDragOver(e, i) { e.preventDefault(); if (listDrag && listDrag.from !== i) setListDrag(p => ({ ...p, to: i })) }
    function listDrop() { if (listDrag?.to != null) onMoveList(listDrag.from, listDrag.to); setListDrag(null) }
    function listDragEnd() { setListDrag(null) }

    const bg = BG_MAP[background] || null

    return (
        <div className="flex-1 flex items-start gap-5 p-6 overflow-x-auto overflow-y-hidden" style={bg ? { background: bg } : undefined}>
            <Confetti active={confettiActive} onDone={onConfettiDone} />
            {lists.map((list, i) => (
                <div key={list.id} draggable onDragStart={() => listDragStart(i)} onDragOver={e => listDragOver(e, i)} onDrop={listDrop} onDragEnd={listDragEnd}
                    className="shrink-0" style={{
                        opacity: listDrag?.from === i ? 0.3 : 1,
                        transform: listDrag?.to === i ? 'scale(1.02)' : 'none',
                        transition: 'opacity .15s, transform .15s',
                    }}>
                    <List list={list} labelColors={labelColors} priorityColors={priorityColors}
                        onDelete={() => onDeleteList(list.id)}
                        onUpdateTitle={t => onUpdateListTitle(list.id, t)}
                        onDuplicate={() => onDuplicateList(list.id)}
                        onToggleCollapse={() => onToggleCollapse(list.id)}
                        onSort={by => onSortList(list.id, by)}
                        onAddCard={t => onAddCard(list.id, t)}
                        onUpdateCard={(cid, u) => onUpdateCard(list.id, cid, u)}
                        onDeleteCard={cid => onDeleteCard(list.id, cid)}
                        onDuplicateCard={cid => onDuplicateCard(list.id, cid)}
                        onArchiveCard={cid => onArchiveCard(list.id, cid)}
                        onCardDragStart={cid => cardDragStart(list.id, cid)}
                        onCardDragOver={idx => cardDragOver(list.id, idx)}
                        onCardDrop={cardDrop}
                        onCardDragEnd={cardDragEnd}
                        dragState={dragState} />
                </div>
            ))}
            <div className="shrink-0">
                {adding ? (
                    <form onSubmit={submitList} className="list-col p-3 w-[280px] flex flex-col gap-2">
                        <input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="List title..." className="inp" />
                        <div className="flex gap-2">
                            <button type="submit" className="btn-p"><Plus s={13} />Add</button>
                            <button type="button" onClick={() => { setAdding(false); setTitle('') }} className="btn-g">Cancel</button>
                        </div>
                    </form>
                ) : (
                    <button onClick={() => setAdding(true)} className="add-list-btn">+ Add list</button>
                )}
            </div>
        </div>
    )
}
