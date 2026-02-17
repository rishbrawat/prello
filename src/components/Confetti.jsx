import { useState, useEffect } from 'react'

const COLORS = ['#7c5cfc', '#f97066', '#36bfb1', '#f7b955', '#ee78b8', '#5ea2ef', '#22c55e', '#f59e0b']

export default function Confetti({ active, onDone }) {
    const [pieces, setPieces] = useState([])

    useEffect(() => {
        if (!active) return
        const arr = Array.from({ length: 60 }, (_, i) => ({
            id: i,
            x: Math.random() * 100,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            size: 4 + Math.random() * 7,
            delay: Math.random() * 0.6,
            dur: 1.2 + Math.random() * 1,
            shape: Math.random() > 0.5 ? '50%' : '2px',
        }))
        setPieces(arr)
        const t = setTimeout(() => { setPieces([]); onDone?.() }, 2800)
        return () => clearTimeout(t)
    }, [active])

    if (!pieces.length) return null

    return (
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 100 }}>
            {pieces.map(p => (
                <div key={p.id} className="confetti-piece" style={{
                    left: p.x + '%',
                    width: p.size, height: p.size,
                    borderRadius: p.shape,
                    background: p.color,
                    '--dur': p.dur + 's',
                    '--delay': p.delay + 's',
                }} />
            ))}
        </div>
    )
}
