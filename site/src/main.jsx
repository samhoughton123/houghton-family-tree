import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ReactFlowProvider } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/source-serif-4'
import { Search, X, BookOpen, CircleHelp, Users, ChevronRight } from 'lucide-react'
import { people, graph, searchPeople, subtitle, claims, explanation, groups, readable } from './model'
import { layout } from './layout'
import Tree, { Cameo, Oak } from './Tree'
import Inspector, { Grade } from './Inspector'
import Salford from './Salford'
import './style.css'

function PersonSearch({ choose }) {
  const [q, setQ] = useState('')
  const [visible, setVisible] = useState(false)
  const [cursor, setCursor] = useState(0)
  const ref = useRef()
  const results = useMemo(() => searchPeople(q), [q])
  function pick(id) {
    setQ('')
    setVisible(false)
    ref.current.blur()
    choose(id)
  }
  useEffect(() => {
    function shortcut(e) {
      if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) && e.target !== ref.current) {
        e.preventDefault()
        ref.current.focus()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  useEffect(() => {
    if (visible) document.querySelector('.result.current')?.scrollIntoView({ block: 'nearest' })
  }, [visible, cursor])
  return (
    <div
      className="search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setVisible(false)
      }}
    >
      <Search size={18} />
      <input
        aria-label="Search people"
        placeholder="Search people…"
        ref={ref}
        value={q}
        onFocus={() => {
          setVisible(true)
          setCursor(0)
        }}
        onChange={(e) => {
          setQ(e.target.value)
          setCursor(0)
          setVisible(true)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            ref.current.blur()
            setVisible(false)
            e.stopPropagation()
          }
          if (e.key === 'Enter' && results[cursor]) pick(results[cursor].id)
          if (e.key.startsWith('Arrow')) {
            e.preventDefault()
            setCursor((i) => Math.max(0, Math.min(results.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))))
          }
        }}
      />
      {visible ? (
        <button
          aria-label="Dismiss search"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            ref.current.blur()
            setQ('')
            setVisible(false)
          }}
        >
          <X size={16} />
        </button>
      ) : (
        <kbd>/</kbd>
      )}
      {visible && (
        <div className="results float">
          <div className="result-label">
            {results.length
              ? results.length + ' ' + (results.length === 1 ? 'person' : 'people')
              : 'No matches. Try another name or place.'}
          </div>
          {results.map((p, i) => (
            <button
              className={'result ' + (i === cursor ? 'current' : '')}
              key={p.id}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(p.id)}
            >
              <Cameo id={p.id} size={36} />
              <span>
                <b>{p.name}</b>
                <small>{p.note || subtitle(p.id).join(' ')}</small>
              </span>
              <ChevronRight size={15} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
function Dialog({ close }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal-content">
        <button className="close" aria-label="Close" onClick={close}>
          <X size={20} />
        </button>
        <>
          <h2>Exploring the tree</h2>
          <p>
            Drag the canvas to move, scroll or pinch to zoom. Search by name, spelling, place or year with{' '}
            <kbd>/</kbd>.
          </p>
          <p>
            Choose a person for their evidence. The arrows on a card and the branch button in the profile move
            to that family group. The silhouettes are illustrations.
          </p>
          <p>
            Click a line or its marker to inspect a relationship. Rings indicate marriage. A question mark
            compares records that may refer to the same person. One person can have several profiles while that question is open. A shared line to a child lets you choose either parent. The
            documents tab includes original files and searchable text.
          </p>
          <h3>Evidence key</h3>
          <p>
            Choose a grade to highlight its lines. Direct means a record explicitly states the link or it
            comes from first-hand knowledge. The sidebar shows the exact assessment.
          </p>
          {Object.values(groups).map((v) => (
            <section key={v.label}>
              <h4>{v.label}</h4>
              {v.grades.map((status) => (
                <p key={status}>
                  <Grade status={status} /> {explanation[status]}
                </p>
              ))}
            </section>
          ))}
          <a href={readable('research/grading.md')} target="_blank" rel="noreferrer">
            Read all grading rules ↗
          </a>
        </>
      </div>
    </dialog>
  )
}

const familyShortcuts = new Map([
  ['#studley', 'thomas-bidford-child-thomas'],
  ['#three-anns', 'anne-harburn-1734'],
  ['#william', 'william-studley-1841'],
  ['#joseph', 'thomas-bidford-child-joseph'],
])
const requestedId = location.hash.startsWith('#person/') ? location.hash.slice(8) : ''
const initialSubject = familyShortcuts.get(location.hash) ??
  (Object.hasOwn(people, requestedId) ? requestedId : 'bert')
const start = { mode: 'family', subject: initialSubject, selection: null }
function App() {
  const [history, setHistory] = useState({ stack: [start], at: 0 })
  const [compare, setCompare] = useState(location.hash === '#salford')
  const [modal, setModal] = useState(false)
  const view = history.stack[history.at]
  const { mode, subject, selection } = view
  const group = useMemo(() => layout(mode, subject), [mode, subject])
  function visit(update) {
    const next = { ...view, ...update }
    if (next.mode === mode && next.subject === subject && next.selection === selection) return
    const stack = [...history.stack.slice(0, history.at + 1), next].slice(-80)
    setHistory({ stack, at: stack.length - 1 })
  }
  function historyNav(d) {
    setHistory((h) => ({ ...h, at: Math.max(0, Math.min(h.stack.length - 1, h.at + d)) }))
  }
  const open = (id) =>
    visit({ selection: { type: 'person', id }, subject: group.positions[id] ? subject : id })
  function showEdge(records, id = records[0].id, branches) {
    const c = claims[id]
    const inView = group.positions[c.subject] && group.positions[c.object]
    visit({ subject: inView ? subject : c.object, selection: { type: 'edge', id, records, branches } })
  }
  const move = (id, inspect = false) =>
    visit({ subject: id, selection: inspect ? { type: 'person', id } : null, mode: 'family' })
  const close = () => selection && visit({ selection: null })
  function setMode(next) {
    if (next === mode) return
    const id =
      selection?.type === 'person'
        ? selection.id
        : selection?.type === 'edge'
          ? claims[selection.id].object
          : subject
    visit({ mode: next, subject: id, selection: null })
  }
  useEffect(() => {
    function escape(e) {
      if (e.key === 'Escape' && !modal && !compare) close()
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  })
  const props = {
    compare: () => setCompare(true),
    open,
    showEdge,
    move,
    close,
    selection,
    group,
    subject,
    mode,
    setMode,
    historyNav,
    canBack: history.at > 0,
    canForward: history.at + 1 < history.stack.length,
  }
  return (
    <div className="app">
      <header>
        <button className="brand" onClick={() => move('bert')} title="Back to the starting family">
          <Oak />
          <span>
            Houghton <em>Family Tree</em>
          </span>
        </button>
        <PersonSearch choose={(id) => visit({ subject: id, selection: { type: 'person', id } })} />
        <div className="header-end">
          <button className="salford-launch" onClick={props.compare} aria-label="Compare Salford 1759">
            <span>Salford </span>1759
          </button>
          <span className="people-count">
            <Users size={17} />
            {graph.people.length} profiles
          </span>
          <a
            className="stories"
            href={readable('INTERESTING_FACTS.md')}
            target="_blank"
            rel="noreferrer"
            aria-label="Family stories"
          >
            <BookOpen size={17} />
            <span>Family stories</span>
          </a>
          <button className="help" aria-label="How to use the tree" onClick={() => setModal(true)}>
            <CircleHelp size={20} />
          </button>
        </div>
      </header>
      <div className="workspace">
        <ReactFlowProvider>
          <Tree {...props} />
        </ReactFlowProvider>
        {selection && <Inspector key={selection.id} {...props} back={() => historyNav(-1)} />}
      </div>
      {compare && <Salford
        close={() => setCompare(false)}
        brides={() => { setCompare(false); move('anne-harburn-1734') }}
        child={() => { setCompare(false); move('thomas-1759', true) }}
        inspect={(id) => {
          setCompare(false)
          const c = claims[id]
          visit({mode: 'family', subject: ['C199','C200','C201'].includes(id) ? 'anne-harburn-1734'
            : ['C020','C027'].includes(id) ? c.object : 'thomas-1759',
            selection: {type:'edge', id, records:[c]}})
        }}
      />}
      {modal && <Dialog close={() => setModal(false)} />}
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
