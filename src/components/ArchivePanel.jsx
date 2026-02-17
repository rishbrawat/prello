import { X, Undo, Trash } from './Icons'

export default function ArchivePanel({ archive, onRestore, onDeletePerm, onClose, labelColors }) {
    return (
        <>
            <div className="fixed inset-0 z-30" style={{ background: 'transparent' }} onClick={onClose} />
            <div className="slide-panel">
                <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--border)' }}>
                    <h2 className="font-semibold text-sm" style={{ color: 'var(--tx)' }}>Archived Cards</h2>
                    <button className="btn-i" onClick={onClose}><X s={16} /></button>
                </div>
                <div className="p-3" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {archive.length === 0 && (
                        <p className="text-center py-8" style={{ color: 'var(--tx4)', fontSize: '13px' }}>No archived cards</p>
                    )}
                    {archive.map(card => (
                        <div key={card.id} className="p-3 rounded-lg" style={{ background: 'var(--subtle)', border: '1px solid var(--border)' }}>
                            {card.labels?.length > 0 && (
                                <div className="flex flex-wrap gap-1 mb-1.5">
                                    {card.labels.map(l => {
                                        const st = labelColors[l] || { bg: 'var(--hover)', color: 'var(--tx3)', dot: 'var(--tx4)' }
                                        return <span key={l} className="label-b" style={{ background: st.bg, color: st.color, fontSize: '10px', padding: '1px 6px' }}>{l}</span>
                                    })}
                                </div>
                            )}
                            <p className="text-sm mb-1" style={{ color: 'var(--tx)' }}>{card.title}</p>
                            <p className="text-xs mb-2" style={{ color: 'var(--tx4)' }}>from {card.fromList}</p>
                            <div className="flex gap-1">
                                <button className="btn-g" style={{ fontSize: '12px', padding: '4px 8px' }} onClick={() => onRestore(card.id)}>
                                    <Undo s={12} /> Restore
                                </button>
                                <button className="btn-d" style={{ fontSize: '12px', padding: '4px 8px' }} onClick={() => onDeletePerm(card.id)}>
                                    <Trash s={12} /> Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    )
}
