import { useState, useEffect } from 'react'
import Markdown from './Markdown'
import { X, Tag, Flag, Calendar, Trash, Check, Copy, Archive, Plus, CheckSq, Sq, Clock, Text } from './Icons'

const ALL_LABELS = ['setup', 'design', 'docs', 'feature', 'review', 'bug', 'research', 'urgent']
const PRIORITIES = ['low', 'medium', 'high', 'urgent']
const COVERS = ['', '#7c5cfc', '#f97066', '#36bfb1', '#f7b955', '#ee78b8', '#5ea2ef', '#94a3b8', '#1d2939']

export default function CardModal({ card, labelColors, priorityColors, onUpdate, onDelete, onDuplicate, onArchive, onClose }) {
    const [title, setTitle] = useState(card.title)
    const [desc, setDesc] = useState(card.description)
    const [labels, setLabels] = useState(card.labels)
    const [priority, setPriority] = useState(card.priority || 'medium')
    const [due, setDue] = useState(card.due || '')
    const [cover, setCover] = useState(card.cover || '')
    const [checklist, setChecklist] = useState(card.checklist || [])
    const [newCheck, setNewCheck] = useState('')
    const [showLabels, setShowLabels] = useState(false)
    const [showPriority, setShowPriority] = useState(false)
    const [showCover, setShowCover] = useState(false)
    const [showChecklist, setShowChecklist] = useState(checklist.length > 0)
    const [previewMd, setPreviewMd] = useState(false)
    const [showActivity, setShowActivity] = useState(false)

    useEffect(() => {
        const fn = e => { if (e.key === 'Escape') onClose() }
        document.addEventListener('keydown', fn)
        return () => document.removeEventListener('keydown', fn)
    }, [onClose])

    function save() {
        onUpdate({
            title: title.trim() || card.title, description: desc, labels, priority, due, cover, checklist,
            activity: [...(card.activity || []), { action: 'edited', time: new Date().toISOString() }]
        })
        onClose()
    }

    function toggleLabel(l) { setLabels(p => p.includes(l) ? p.filter(x => x !== l) : [...p, l]) }
    function toggleCheck(id) { setChecklist(p => p.map(c => c.id === id ? { ...c, done: !c.done } : c)) }
    function removeCheck(id) { setChecklist(p => p.filter(c => c.id !== id)) }
    function addCheck(e) {
        e.preventDefault()
        if (!newCheck.trim()) return
        setChecklist(p => [...p, { id: Date.now().toString(36), text: newCheck.trim(), done: false }])
        setNewCheck('')
    }

    const activity = card.activity || []
    const clDone = checklist.filter(c => c.done).length

    return (
        <div className="modal-bg" onClick={onClose}>
            <div onClick={e => e.stopPropagation()} className="modal-box">
                {cover && <div style={{ background: cover, height: 6, borderRadius: '16px 16px 0 0' }} />}

                <div className="flex items-start justify-between p-5 pb-2">
                    <div className="flex-1">
                        <input value={title} onChange={e => setTitle(e.target.value)}
                            className="w-full bg-transparent font-semibold outline-none pb-1"
                            style={{ fontSize: 16, color: 'var(--tx)', borderBottom: '2px solid transparent' }}
                            onFocus={e => e.target.style.borderBottomColor = 'var(--accent)'}
                            onBlur={e => e.target.style.borderBottomColor = 'transparent'} />
                        {labels.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                                {labels.map(l => {
                                    const s = labelColors[l] || { bg: 'var(--hover)', color: 'var(--tx3)', dot: 'var(--tx4)' }
                                    return <span key={l} className="label-b" style={{ background: s.bg, color: s.color }}><span className="label-d" style={{ background: s.dot }} />{l}</span>
                                })}
                            </div>
                        )}
                    </div>
                    <button className="btn-i ml-2" onClick={onClose}><X s={16} /></button>
                </div>

                <div className="px-5 pb-5 flex flex-col gap-4">
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2"><Text s={13} /><span className="section-label">Description</span></div>
                            {desc && <button className="btn-g" style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => setPreviewMd(!previewMd)}>{previewMd ? 'Edit' : 'Preview'}</button>}
                        </div>
                        {previewMd ? (
                            <div className="p-3 rounded-lg" style={{ background: 'var(--subtle)', minHeight: 60 }}>
                                <Markdown text={desc} />
                            </div>
                        ) : (
                            <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Add details... (supports **bold**, *italic*, `code`, [links](url))" rows={3} className="inp" style={{ resize: 'none' }} />
                        )}
                    </div>

                    <div className="flex gap-3 flex-wrap">
                        <div className="flex-1" style={{ minWidth: 140 }}>
                            <div className="flex items-center gap-2 mb-1.5"><Calendar s={13} /><span className="section-label">Due Date</span></div>
                            <input type="date" value={due} onChange={e => setDue(e.target.value)} className="inp" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1.5"><Flag s={13} /><span className="section-label">Priority</span></div>
                            <div className="flex gap-1.5">
                                {PRIORITIES.map(p => (
                                    <button key={p} onClick={() => setPriority(p)}
                                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer"
                                        style={{
                                            background: priority === p ? 'var(--subtle)' : 'transparent',
                                            border: `1px solid ${priority === p ? priorityColors[p] : 'var(--border)'}`,
                                            color: priority === p ? priorityColors[p] : 'var(--tx3)', fontFamily: 'inherit',
                                        }}>
                                        <span className="prio-d" style={{ background: priorityColors[p] }} />{p}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div>
                        <button className="flex items-center gap-2 mb-1.5 cursor-pointer" onClick={() => setShowLabels(!showLabels)}
                            style={{ background: 'none', border: 'none', fontFamily: 'inherit', padding: 0, color: 'var(--tx4)' }}>
                            <Tag s={13} /><span className="section-label">Labels {showLabels ? '▾' : '▸'}</span>
                        </button>
                        {showLabels && (
                            <div className="flex flex-wrap gap-1.5 mt-1">
                                {ALL_LABELS.map(l => {
                                    const s = labelColors[l] || { bg: 'var(--hover)', color: 'var(--tx3)', dot: 'var(--tx4)' }
                                    const on = labels.includes(l)
                                    return (
                                        <button key={l} onClick={() => toggleLabel(l)} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer"
                                            style={{ background: on ? s.bg : 'var(--subtle)', border: `1px solid ${on ? s.dot : 'var(--border)'}`, color: on ? s.color : 'var(--tx3)', fontFamily: 'inherit' }}>
                                            <span className="label-d" style={{ background: s.dot }} />{l}{on && <Check s={11} />}
                                        </button>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    <div>
                        <button className="flex items-center gap-2 mb-1.5 cursor-pointer" onClick={() => setShowCover(!showCover)}
                            style={{ background: 'none', border: 'none', fontFamily: 'inherit', padding: 0, color: 'var(--tx4)' }}>
                            <span className="section-label">Cover Color {showCover ? '▾' : '▸'}</span>
                        </button>
                        {showCover && (
                            <div className="flex gap-2 mt-1">
                                {COVERS.map(c => (
                                    <button key={c || 'none'} onClick={() => setCover(c)}
                                        className={`bg-swatch ${cover === c ? 'active' : ''}`}
                                        style={{ background: c || 'var(--hover)', width: 24, height: 24 }}
                                        title={c || 'None'} />
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <button className="flex items-center gap-2 mb-1.5 cursor-pointer" onClick={() => setShowChecklist(!showChecklist)}
                            style={{ background: 'none', border: 'none', fontFamily: 'inherit', padding: 0, color: 'var(--tx4)' }}>
                            <CheckSq s={13} /><span className="section-label">Checklist {checklist.length > 0 ? `(${clDone}/${checklist.length})` : ''} {showChecklist ? '▾' : '▸'}</span>
                        </button>
                        {showChecklist && (
                            <div className="mt-1">
                                {checklist.length > 0 && (
                                    <div className="progress-bar mb-2">
                                        <div className="progress-fill" style={{ width: (checklist.length ? clDone / checklist.length * 100 : 0) + '%', background: clDone === checklist.length ? '#10b981' : 'var(--accent)' }} />
                                    </div>
                                )}
                                <div className="flex flex-col gap-1 mb-2">
                                    {checklist.map(item => (
                                        <div key={item.id} className="flex items-center gap-2 group">
                                            <button onClick={() => toggleCheck(item.id)} className="btn-i" style={{ width: 20, height: 20, color: item.done ? '#10b981' : 'var(--tx4)' }}>
                                                {item.done ? <CheckSq s={14} /> : <Sq s={14} />}
                                            </button>
                                            <span className="text-sm flex-1" style={{ color: item.done ? 'var(--tx4)' : 'var(--tx)', textDecoration: item.done ? 'line-through' : 'none' }}>{item.text}</span>
                                            <button onClick={() => removeCheck(item.id)} className="btn-i opacity-0 group-hover:opacity-100" style={{ width: 20, height: 20 }}><X s={12} /></button>
                                        </div>
                                    ))}
                                </div>
                                <form onSubmit={addCheck} className="flex gap-2">
                                    <input value={newCheck} onChange={e => setNewCheck(e.target.value)} placeholder="Add item..." className="inp flex-1" style={{ padding: '5px 10px' }} />
                                    <button type="submit" className="btn-p" style={{ padding: '5px 10px' }}><Plus s={12} /></button>
                                </form>
                            </div>
                        )}
                    </div>

                    {activity.length > 0 && (
                        <div>
                            <button className="flex items-center gap-2 mb-1.5 cursor-pointer" onClick={() => setShowActivity(!showActivity)}
                                style={{ background: 'none', border: 'none', fontFamily: 'inherit', padding: 0, color: 'var(--tx4)' }}>
                                <Clock s={13} /><span className="section-label">Activity {showActivity ? '▾' : '▸'}</span>
                            </button>
                            {showActivity && (
                                <div className="mt-1">
                                    {activity.slice().reverse().slice(0, 10).map((a, i) => (
                                        <div key={i} className="activity-item">
                                            <span style={{ color: 'var(--tx3)' }}>{a.action}</span>
                                            <span style={{ color: 'var(--tx4)' }}>{new Date(a.time).toLocaleString()}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex items-center justify-between pt-3" style={{ borderTop: '1px solid var(--border)' }}>
                        <div className="flex gap-1">
                            <button onClick={onArchive} className="btn-g"><Archive s={13} />Archive</button>
                            <button onClick={onDuplicate} className="btn-g"><Copy s={13} />Duplicate</button>
                            <button onClick={onDelete} className="btn-d"><Trash s={13} />Delete</button>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={onClose} className="btn-g">Cancel</button>
                            <button onClick={save} className="btn-p">Save</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
