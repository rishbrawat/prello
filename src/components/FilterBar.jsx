import { X } from './Icons'

export default function FilterBar({ filters, onFiltersChange, stats, labelColors, priorityColors }) {
    function toggleLabel(l) {
        const next = filters.labels.includes(l)
            ? filters.labels.filter(x => x !== l)
            : [...filters.labels, l]
        onFiltersChange({ ...filters, labels: next })
    }

    function togglePriority(p) {
        const next = filters.priorities.includes(p)
            ? filters.priorities.filter(x => x !== p)
            : [...filters.priorities, p]
        onFiltersChange({ ...filters, priorities: next })
    }

    function setDue(v) {
        onFiltersChange({ ...filters, due: filters.due === v ? null : v })
    }

    function clearAll() {
        onFiltersChange({ labels: [], priorities: [], due: null })
    }

    const hasFilters = filters.labels.length > 0 || filters.priorities.length > 0 || filters.due

    return (
        <div className="px-6 py-2.5 flex items-center gap-4 flex-wrap" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
            <div className="flex items-center gap-3 mr-2">
                <span className="text-xs font-medium" style={{ color: 'var(--tx4)' }}>{stats.total} cards</span>
                {stats.overdue > 0 && <span className="text-xs font-medium" style={{ color: 'var(--danger)' }}>{stats.overdue} overdue</span>}
                {stats.high > 0 && <span className="text-xs font-medium" style={{ color: '#f97066' }}>{stats.high} high priority</span>}
            </div>

            <div style={{ width: '1px', height: '16px', background: 'var(--border)' }} />

            <div className="flex items-center gap-1.5 flex-wrap">
                {Object.entries(labelColors).map(([label, s]) => (
                    <button key={label} className={`filter-chip ${filters.labels.includes(label) ? 'on' : ''}`} onClick={() => toggleLabel(label)}>
                        <span className="label-d" style={{ background: s.dot, width: 6, height: 6 }} />
                        {label}
                    </button>
                ))}
            </div>

            <div style={{ width: '1px', height: '16px', background: 'var(--border)' }} />

            <div className="flex items-center gap-1.5">
                {Object.entries(priorityColors).map(([p, c]) => (
                    <button key={p} className={`filter-chip ${filters.priorities.includes(p) ? 'on' : ''}`} onClick={() => togglePriority(p)}>
                        <span className="prio-d" style={{ background: c }} />
                        {p}
                    </button>
                ))}
            </div>

            <div style={{ width: '1px', height: '16px', background: 'var(--border)' }} />

            <div className="flex items-center gap-1.5">
                <button className={`filter-chip ${filters.due === 'overdue' ? 'on' : ''}`} onClick={() => setDue('overdue')}>Overdue</button>
                <button className={`filter-chip ${filters.due === 'today' ? 'on' : ''}`} onClick={() => setDue('today')}>Today</button>
                <button className={`filter-chip ${filters.due === 'week' ? 'on' : ''}`} onClick={() => setDue('week')}>This week</button>
            </div>

            {hasFilters && (
                <button className="btn-g" style={{ fontSize: '12px', padding: '4px 10px' }} onClick={clearAll}>
                    <X s={12} /> Clear
                </button>
            )}
        </div>
    )
}
