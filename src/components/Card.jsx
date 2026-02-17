import { useState } from 'react'
import CardModal from './CardModal'
import { Grip, Text, Calendar, CheckSq } from './Icons'

export default function Card({
    card, labelColors, priorityColors,
    onUpdate, onDelete, onDuplicate, onArchive,
    onDragStart, onDragOver, onDrop, onDragEnd, isDragging,
}) {
    const [modal, setModal] = useState(false)

    function fmtDue(d) {
        if (!d) return null
        const dt = new Date(d + 'T00:00:00')
        const now = new Date(); now.setHours(0, 0, 0, 0)
        const diff = Math.ceil((dt - now) / 864e5)
        const label = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        if (diff < 0) return { label, color: '#dc2626', bg: '#fef2f2' }
        if (diff === 0) return { label: 'Today', color: '#d97706', bg: '#fffbeb' }
        if (diff === 1) return { label: 'Tomorrow', color: '#d97706', bg: '#fffbeb' }
        if (diff <= 7) return { label, color: '#2563eb', bg: '#eff6ff' }
        return { label, color: 'var(--tx3)', bg: 'var(--hover)' }
    }

    const due = fmtDue(card.due)
    const cl = card.checklist || []
    const clDone = cl.filter(x => x.done).length
    const clTotal = cl.length

    return (
        <>
            <div
                draggable
                onDragStart={e => { e.stopPropagation(); e.dataTransfer.effectAllowed = 'move'; onDragStart() }}
                onDragOver={e => { e.preventDefault(); e.stopPropagation(); onDragOver() }}
                onDrop={e => { e.preventDefault(); e.stopPropagation(); onDrop() }}
                onDragEnd={onDragEnd}
                onClick={() => setModal(true)}
                className={`card-item ${isDragging ? 'dragging' : ''}`}
            >
                <span className="grip"><Grip s={12} /></span>

                {card.cover && <div className="rounded-t" style={{ background: card.cover, height: 4, margin: '-10px -12px 8px', borderRadius: '9px 9px 0 0' }} />}

                {card.labels.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-1.5">
                        {card.labels.map(l => {
                            const s = labelColors[l] || { bg: 'var(--hover)', color: 'var(--tx3)', dot: 'var(--tx4)' }
                            return <span key={l} className="label-b" style={{ background: s.bg, color: s.color }}><span className="label-d" style={{ background: s.dot }} />{l}</span>
                        })}
                    </div>
                )}

                <div className="flex items-start gap-2">
                    {card.priority && <span className="prio-d mt-1.5" style={{ background: priorityColors[card.priority] || '#94a3b8' }} title={card.priority} />}
                    <p className="text-sm leading-snug flex-1" style={{ color: 'var(--tx)' }}>{card.title}</p>
                </div>

                {(card.description || due || clTotal > 0) && (
                    <div className="flex items-center gap-2.5 mt-2 flex-wrap">
                        {card.description && <span style={{ color: 'var(--tx4)' }}><Text s={12} /></span>}
                        {due && (
                            <span className="due-t" style={{ background: due.bg, color: due.color }}>
                                <Calendar s={10} />{due.label}
                            </span>
                        )}
                        {clTotal > 0 && (
                            <span className="due-t" style={{ background: clDone === clTotal ? '#ecfdf5' : 'var(--hover)', color: clDone === clTotal ? '#059669' : 'var(--tx3)' }}>
                                <CheckSq s={10} />{clDone}/{clTotal}
                            </span>
                        )}
                    </div>
                )}

                {clTotal > 0 && (
                    <div className="progress-bar mt-2">
                        <div className="progress-fill" style={{ width: (clDone / clTotal * 100) + '%', background: clDone === clTotal ? '#10b981' : 'var(--accent)' }} />
                    </div>
                )}
            </div>

            {modal && (
                <CardModal card={card} labelColors={labelColors} priorityColors={priorityColors}
                    onUpdate={onUpdate} onDelete={() => { onDelete(); setModal(false) }}
                    onDuplicate={() => { onDuplicate(); setModal(false) }}
                    onArchive={() => { onArchive(); setModal(false) }}
                    onClose={() => setModal(false)} />
            )}
        </>
    )
}
