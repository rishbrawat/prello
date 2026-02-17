import { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import Board from './components/Board'
import FilterBar from './components/FilterBar'
import ArchivePanel from './components/ArchivePanel'

const ACCENTS = ['#7c5cfc', '#f97066', '#36bfb1', '#f7b955', '#ee78b8', '#5ea2ef']

const LABEL_COLORS = {
  setup: { bg: '#eff6ff', color: '#2563eb', dot: '#3b82f6' },
  design: { bg: '#fdf2fa', color: '#c026d3', dot: '#d946ef' },
  docs: { bg: '#ecfdf5', color: '#059669', dot: '#10b981' },
  feature: { bg: '#fffbeb', color: '#d97706', dot: '#f59e0b' },
  review: { bg: '#f5f3ff', color: '#7c3aed', dot: '#8b5cf6' },
  bug: { bg: '#fef2f2', color: '#dc2626', dot: '#ef4444' },
  research: { bg: '#f0fdf4', color: '#15803d', dot: '#22c55e' },
  urgent: { bg: '#fff7ed', color: '#ea580c', dot: '#f97316' },
}

const PRIO_COLORS = { low: '#94a3b8', medium: '#f59e0b', high: '#f97066', urgent: '#dc2626' }
const PRIO_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 }

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7) }
function now() { return new Date().toISOString() }

function makeCard(title) {
  return { id: 'c-' + uid(), title, description: '', labels: [], priority: 'medium', due: '', cover: '', checklist: [], createdAt: now(), activity: [{ action: 'created', time: now() }] }
}

const DEFAULT_DATA = {
  boards: [{
    id: 'b-1', title: 'Project Board', background: 'default',
    lists: [
      {
        id: 'l-1', title: 'Backlog', accent: ACCENTS[0], collapsed: false, cards: [
          { ...makeCard('Research competitor features'), labels: ['research'], priority: 'low' },
          { ...makeCard('Write product requirements doc'), labels: ['docs'], priority: 'medium', due: '2026-02-20', description: 'Outline the MVP scope and key user stories.' },
        ]
      },
      {
        id: 'l-2', title: 'To Do', accent: ACCENTS[1], collapsed: false, cards: [
          { ...makeCard('Design onboarding screens'), labels: ['design'], priority: 'high', due: '2026-02-18', description: 'Create mockups for the first-time user experience.' },
          { ...makeCard('Build notification service'), labels: ['feature'], priority: 'medium', due: '2026-02-22' },
        ]
      },
      {
        id: 'l-3', title: 'In Progress', accent: ACCENTS[2], collapsed: false, cards: [
          { ...makeCard('Implement OAuth login'), labels: ['feature'], priority: 'high', due: '2026-02-19', description: 'Google and GitHub OAuth.' },
          { ...makeCard('Fix responsive layout bugs'), labels: ['bug'], priority: 'urgent', due: '2026-02-17', cover: '#f97066' },
        ]
      },
      {
        id: 'l-4', title: 'Review', accent: ACCENTS[3], collapsed: false, cards: [
          { ...makeCard('PR: User profile page'), labels: ['review'], priority: 'medium', description: 'Needs final review before merge.' },
        ]
      },
      {
        id: 'l-5', title: 'Done', accent: ACCENTS[4], collapsed: false, cards: [
          { ...makeCard('Configure CI/CD pipeline'), labels: ['setup'], priority: 'low' },
          { ...makeCard('Database schema v1'), labels: ['design'], priority: 'medium' },
        ]
      },
    ],
  }],
  activeBoardId: 'b-1',
  archive: [],
}

function loadData() {
  try { const s = localStorage.getItem('prello'); return s ? JSON.parse(s) : null } catch { return null }
}

function App() {
  const [data, setData] = useState(() => loadData() || DEFAULT_DATA)
  const [hist, setHist] = useState({ past: [], future: [] })
  const [dark, setDark] = useState(() => localStorage.getItem('prello-dark') === 'true')
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({ labels: [], priorities: [], due: null })
  const [showFilters, setShowFilters] = useState(false)
  const [showArchive, setShowArchive] = useState(false)
  const [confetti, setConfetti] = useState(false)

  const board = data.boards.find(b => b.id === data.activeBoardId) || data.boards[0]

  useEffect(() => { localStorage.setItem('prello', JSON.stringify(data)) }, [data])
  useEffect(() => {
    localStorage.setItem('prello-dark', dark)
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  }, [dark])

  function save(next) {
    setHist(h => ({ past: [...h.past.slice(-40), data], future: [] }))
    setData(next)
  }

  const undo = useCallback(() => {
    setHist(h => {
      if (!h.past.length) return h
      const prev = h.past[h.past.length - 1]
      setData(prev)
      return { past: h.past.slice(0, -1), future: [data, ...h.future] }
    })
  }, [data])

  const redo = useCallback(() => {
    setHist(h => {
      if (!h.future.length) return h
      const next = h.future[0]
      setData(next)
      return { past: [...h.past, data], future: h.future.slice(1) }
    })
  }, [data])

  useEffect(() => {
    const fn = e => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo() }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo() }
      if (e.key === 'f' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); setShowFilters(p => !p) }
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [undo, redo])

  function patchBoard(fn) {
    save({ ...data, boards: data.boards.map(b => b.id === board.id ? fn(b) : b) })
  }

  function patchList(listId, fn) {
    patchBoard(b => ({ ...b, lists: b.lists.map(l => l.id === listId ? fn(l) : l) }))
  }

  function addList(title) {
    const accent = ACCENTS[board.lists.length % ACCENTS.length]
    patchBoard(b => ({ ...b, lists: [...b.lists, { id: 'l-' + uid(), title, accent, collapsed: false, cards: [] }] }))
  }

  function deleteList(id) { patchBoard(b => ({ ...b, lists: b.lists.filter(l => l.id !== id) })) }

  function updateListTitle(id, title) { patchList(id, l => ({ ...l, title })) }

  function duplicateList(id) {
    patchBoard(b => {
      const src = b.lists.find(l => l.id === id)
      if (!src) return b
      const dup = { ...src, id: 'l-' + uid(), title: src.title + ' (copy)', cards: src.cards.map(c => ({ ...c, id: 'c-' + uid() })) }
      const idx = b.lists.findIndex(l => l.id === id)
      const next = [...b.lists]
      next.splice(idx + 1, 0, dup)
      return { ...b, lists: next }
    })
  }

  function toggleCollapse(id) { patchList(id, l => ({ ...l, collapsed: !l.collapsed })) }

  function sortList(id, by) {
    patchList(id, l => ({
      ...l,
      cards: [...l.cards].sort((a, b) => {
        if (by === 'priority') return (PRIO_ORDER[a.priority] ?? 2) - (PRIO_ORDER[b.priority] ?? 2)
        if (by === 'due') { if (!a.due) return 1; if (!b.due) return -1; return a.due.localeCompare(b.due) }
        if (by === 'title') return a.title.localeCompare(b.title)
        if (by === 'created') return new Date(b.createdAt) - new Date(a.createdAt)
        return 0
      }),
    }))
  }

  function addCard(listId, title) { patchList(listId, l => ({ ...l, cards: [...l.cards, makeCard(title)] })) }

  function updateCard(listId, cardId, updates) {
    patchList(listId, l => ({ ...l, cards: l.cards.map(c => c.id === cardId ? { ...c, ...updates } : c) }))
  }

  function deleteCard(listId, cardId) { patchList(listId, l => ({ ...l, cards: l.cards.filter(c => c.id !== cardId) })) }

  function duplicateCard(listId, cardId) {
    patchList(listId, l => {
      const src = l.cards.find(c => c.id === cardId)
      if (!src) return l
      const dup = { ...src, id: 'c-' + uid(), title: src.title + ' (copy)', createdAt: now(), activity: [{ action: 'created', time: now() }] }
      const idx = l.cards.findIndex(c => c.id === cardId)
      const next = [...l.cards]
      next.splice(idx + 1, 0, dup)
      return { ...l, cards: next }
    })
  }

  function archiveCard(listId, cardId) {
    const list = board.lists.find(l => l.id === listId)
    const card = list?.cards.find(c => c.id === cardId)
    if (!card) return
    const archived = { ...card, fromList: list.title, archivedAt: now() }
    const next = { ...data, boards: data.boards.map(b => b.id === board.id ? { ...b, lists: b.lists.map(l => l.id === listId ? { ...l, cards: l.cards.filter(c => c.id !== cardId) } : l) } : b), archive: [...data.archive, archived] }
    save(next)
  }

  function restoreCard(cardId) {
    const entry = data.archive.find(c => c.id === cardId)
    if (!entry) return
    const { fromList, archivedAt, ...card } = entry
    const targetList = board.lists.find(l => l.title === fromList) || board.lists[0]
    if (!targetList) return
    const restored = { ...card, activity: [...(card.activity || []), { action: 'restored', time: now() }] }
    const next = {
      ...data,
      boards: data.boards.map(b => b.id === board.id ? { ...b, lists: b.lists.map(l => l.id === targetList.id ? { ...l, cards: [...l.cards, restored] } : l) } : b),
      archive: data.archive.filter(c => c.id !== cardId),
    }
    save(next)
  }

  function deleteArchived(cardId) { save({ ...data, archive: data.archive.filter(c => c.id !== cardId) }) }

  function moveCard(fromId, toId, cardId, idx) {
    patchBoard(b => {
      const fromList = b.lists.find(l => l.id === fromId)
      if (!fromList) return b
      const card = fromList.cards.find(c => c.id === cardId)
      if (!card) return b
      const toList = b.lists.find(l => l.id === toId)
      const isDone = toList && /done/i.test(toList.title) && !(fromId === toId)
      if (isDone) setTimeout(() => setConfetti(true), 100)
      const moved = { ...card, activity: [...(card.activity || []), ...(fromId !== toId ? [{ action: 'moved to ' + (toList?.title || ''), time: now() }] : [])] }
      return {
        ...b,
        lists: b.lists.map(l => {
          if (l.id === fromId && l.id === toId) { const f = l.cards.filter(c => c.id !== cardId); f.splice(idx, 0, moved); return { ...l, cards: f } }
          if (l.id === fromId) return { ...l, cards: l.cards.filter(c => c.id !== cardId) }
          if (l.id === toId) { const n = [...l.cards]; n.splice(idx, 0, moved); return { ...l, cards: n } }
          return l
        }),
      }
    })
  }

  function moveList(from, to) {
    patchBoard(b => { const n = [...b.lists]; const [m] = n.splice(from, 1); n.splice(to, 0, m); return { ...b, lists: n } })
  }

  function addBoard(title) {
    const id = 'b-' + uid()
    save({ ...data, boards: [...data.boards, { id, title, background: 'default', lists: [] }], activeBoardId: id })
  }

  function deleteBoard(id) {
    if (data.boards.length <= 1) return
    const remaining = data.boards.filter(b => b.id !== id)
    save({ ...data, boards: remaining, activeBoardId: data.activeBoardId === id ? remaining[0].id : data.activeBoardId })
  }

  function switchBoard(id) { setData(d => ({ ...d, activeBoardId: id })) }
  function setBoardTitle(t) { patchBoard(b => ({ ...b, title: t })) }
  function setBackground(bg) { patchBoard(b => ({ ...b, background: bg })) }

  function handleExport() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'prello-backup.json'; a.click()
    URL.revokeObjectURL(url)
  }

  function handleImport(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      try { const d = JSON.parse(ev.target.result); if (d.boards) save(d) } catch { }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const today = new Date(); today.setHours(0, 0, 0, 0)
  const weekEnd = new Date(today); weekEnd.setDate(weekEnd.getDate() + 7)

  const filtered = board.lists.map(list => {
    let cards = list.cards
    if (search.trim()) {
      const q = search.toLowerCase()
      cards = cards.filter(c => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.labels.some(l => l.includes(q)))
    }
    if (filters.labels.length) cards = cards.filter(c => c.labels.some(l => filters.labels.includes(l)))
    if (filters.priorities.length) cards = cards.filter(c => filters.priorities.includes(c.priority))
    if (filters.due === 'overdue') cards = cards.filter(c => c.due && new Date(c.due + 'T00:00:00') < today)
    if (filters.due === 'today') cards = cards.filter(c => c.due && new Date(c.due + 'T00:00:00').getTime() === today.getTime())
    if (filters.due === 'week') cards = cards.filter(c => { if (!c.due) return false; const d = new Date(c.due + 'T00:00:00'); return d >= today && d <= weekEnd })
    return { ...list, cards }
  })

  const allCards = board.lists.flatMap(l => l.cards)
  const stats = {
    total: allCards.length,
    overdue: allCards.filter(c => c.due && new Date(c.due + 'T00:00:00') < today).length,
    high: allCards.filter(c => c.priority === 'high' || c.priority === 'urgent').length,
  }

  return (
    <div className="h-screen flex flex-col">
      <Header
        boardTitle={board.title} onBoardTitleChange={setBoardTitle}
        boards={data.boards} activeBoardId={data.activeBoardId}
        onSwitchBoard={switchBoard} onAddBoard={addBoard} onDeleteBoard={deleteBoard}
        searchQuery={search} onSearchChange={setSearch}
        darkMode={dark} onToggleDark={() => setDark(d => !d)}
        canUndo={hist.past.length > 0} canRedo={hist.future.length > 0} onUndo={undo} onRedo={redo}
        onExport={handleExport} onImportFile={handleImport}
        onToggleArchive={() => setShowArchive(a => !a)} onToggleFilters={() => setShowFilters(f => !f)} showFilters={showFilters}
        background={board.background} onBackgroundChange={setBackground}
      />
      {showFilters && <FilterBar filters={filters} onFiltersChange={setFilters} stats={stats} labelColors={LABEL_COLORS} priorityColors={PRIO_COLORS} />}
      <Board
        lists={filtered} labelColors={LABEL_COLORS} priorityColors={PRIO_COLORS}
        onAddList={addList} onDeleteList={deleteList} onUpdateListTitle={updateListTitle}
        onDuplicateList={duplicateList} onToggleCollapse={toggleCollapse} onSortList={sortList}
        onAddCard={addCard} onUpdateCard={updateCard} onDeleteCard={deleteCard}
        onDuplicateCard={duplicateCard} onArchiveCard={archiveCard}
        onMoveCard={moveCard} onMoveList={moveList}
        background={board.background}
        confettiActive={confetti} onConfettiDone={() => setConfetti(false)}
      />
      {showArchive && <ArchivePanel archive={data.archive} onRestore={restoreCard} onDeletePerm={deleteArchived} onClose={() => setShowArchive(false)} labelColors={LABEL_COLORS} />}
    </div>
  )
}

export default App
