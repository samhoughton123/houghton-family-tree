import React, { createContext, useContext, useLayoutEffect, useRef, useState } from 'react'
import {
  ReactFlow,
  Background,
  Handle,
  Position,
  BaseEdge,
  useReactFlow,
  useOnViewportChange,
} from '@xyflow/react'
import {
  ChevronUp,
  ChevronDown,
  MapPin,
  Minus,
  Plus,
  Maximize,
  LocateFixed,
  ArrowLeft,
  ArrowRight,
  X,
  Network,
  GitFork,
} from 'lucide-react'
import { people, subtitle, links, groups, parents, identity, spouses, statusLabel } from './model'
import { WIDTH, HEIGHT, bounds } from './layout'

export function Oak() {
  const sprigs = [
    [16, 33, -68],
    [12, 25, -55],
    [18, 18, -39],
    [23, 11, -24],
    [31, 8, 0],
    [39, 11, 24],
    [45, 17, 37],
    [50, 25, 56],
    [46, 33, 72],
    [24, 26, -40],
    [31, 21, 0],
    [38, 26, 42],
  ]
  return (
    <svg width="48" height="50" viewBox="0 0 62 60" fill="currentColor" aria-hidden>
      <path d="M15 55Q28 52 28 43Q28 37 16 29Q24 32 29 37L30 16H32L33 35Q40 31 43 29Q34 38 34 43Q34 51 48 55Q39 55 32 52L31 56L29 52Q24 55 15 55" />
      {sprigs.map(([x, y, a]) => (
        <g key={x + '-' + y} transform={'translate(' + x + ' ' + y + ') rotate(' + a + ')'}>
          <path d="M0 12V-2M0 6L-5 1M0 6L5 1" stroke="currentColor" strokeWidth="1.3" />
          <path d="M0 1 Q-5-3 0-8 Q5-3 0 1 M-2 4Q-8 4-7-2Q-2-1-2 4 M2 4Q2-1 7-2Q8 4 2 4" />
        </g>
      ))}
    </svg>
  )
}

// Decorative silhouettes only. These are not photographs of the family.
const female =
  /^(Alice|Anne|Anna|Ann|Esther|Hester|Eliza|Ethel|Emily|Ellen|Elizabeth|Eliz\.|Elsie|Florence|Diane|Jane|Lizzie|Margaret|Martha|Mary|Nanny|Amy|Minnie|Hannah|Emma|Caroline)\b/
export function Cameo({ id, size = 56 }) {
  const woman = female.test(people[id].name)
  return (
    <svg
      className={'cameo ' + (woman ? 'rust' : 'pine')}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden
    >
      <circle cx="32" cy="32" r="31" fill="var(--wash)" />
      <circle cx="32" cy="32" r="28.8" stroke="currentColor" opacity=".3" strokeWidth=".7" fill="none" />
      <g fill="currentColor" transform={woman ? 'translate(64 0) scale(-1 1)' : undefined}>
        {woman ? (
          <>
            <path d="M14 53Q16 48 22 45Q29 43 28 36L23 31Q16 24 22 16Q26 10 36 12Q45 13 44 21Q43 24 46 27L43.6 28L43 31L42 32Q43 37 39 36L35.5 36Q34 41 38 44L46 51L36 54L32 52L28 55Z" />
            <path d="M23 20Q15 15 14 22Q9 27 16 31Q16 37 24 33L30 29L37 21L41 19Q45 18 43 15Q35 8 28 12Z" />
            <path
              stroke="var(--wash)"
              fill="none"
              opacity=".65"
              strokeWidth="1"
              d="M41 16Q39 22 30 23Q24 24 22 30 M21 20Q17 26 22 30M26 41Q31 46 36 42M25 43Q32 48 37 44"
            />
          </>
        ) : (
          <>
            <path d="M11 50Q12 47 24 43L26 38L25 33Q17 27 21 18Q23 10 36 12Q44 12 43 18L42 21L44 24L43 26L46 30L44 31L43 35Q43 39 39 38L35 38L35 42L38 43L42 53L32 51L26 54Z" />
            <path d="M21 26Q14 20 22 16Q23 12 28 13Q32 8 38 12Q46 9 44 16Q42 21 34 20L32 26L28 26L28 33L24 35Z" />
            <path d="M25 36L35 41L33 46L30 42L36 52L31 48L27 42L24 40Z" fill="var(--wash)" />
            <path
              d="M22 42L20 45L25 46L24 48L31 52M26 18Q33 14 38 16"
              fill="none"
              stroke="var(--wash)"
              opacity=".55"
            />
          </>
        )}
      </g>
    </svg>
  )
}

const Controls = createContext(null)
function PersonNode({ id }) {
  const { open, selection, move, group, mode, subject } = useContext(Controls)
  const [when, where] = subtitle(id)
  const name = people[id].name
  const highlighted = selection?.type === 'person' && selection.id === id
  const related =
    selection?.type === 'edge' && selection.records.some((c) => [c.object, c.subject].includes(id))
  const near = mode === 'family' && (subject === id || spouses(subject).includes(id))
  const more =
    mode === 'family' &&
    !near &&
    links(id).some((c) => !group.positions[c.object] || !group.positions[c.subject])
  const upper =
    parents(id).some((p) => !group.positions[p]) || (identity(id).length && group.positions[id]?.y < 0)
  const focus = (e) => {
    e.stopPropagation()
    move(id)
  }
  return (
    <div
      className={
        'person ' + (highlighted ? 'active ' : '') + (related ? 'related ' : '') + (near ? 'center ' : '')
      }
    >
      <Handle type="target" position={Position.Top} />
      <button
        className="person-body"
        aria-label={'Inspect ' + name + ' ' + when}
        onClick={(e) => {
          e.stopPropagation()
          open(id)
        }}
      >
        <Cameo id={id} />
        <span className="person-text">
          <strong className={name.length > 22 ? 'compact' : ''}>{name}</strong>
          {when && <span className="date">{when}</span>}
          {where && (
            <span className="place">
              <MapPin size={13} />
              {where}
            </span>
          )}
        </span>
      </button>
      {more && (
        <button
          onClick={focus}
          className={'expand nodrag ' + (upper ? 'above' : 'below')}
          title={'Explore ' + name + '’s family'}
          aria-label={'Explore ' + name + '’s family'}
        >
          {upper ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  )
}

function elbow(x1, y1, x2, y2, mid = (y1 + y2) / 2) {
  const dir = Math.sign(x2 - x1),
    r = Math.min(14, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 4)
  return (
    'M' +
    x1 +
    ' ' +
    y1 +
    ' V' +
    (mid - r) +
    ' q0 ' +
    r +
    ' ' +
    dir * r +
    ' ' +
    r +
    ' H' +
    (x2 - dir * r) +
    ' q' +
    dir * r +
    ' 0 ' +
    dir * r +
    ' ' +
    r +
    ' V' +
    y2
  )
}
function Line({ id, data }) {
  const { selection, filter, subject, mode } = useContext(Controls)
  const { src, dst, bus, kind, group, offset, records } = data
  const selected = selection?.type === 'edge' && records.some((c) => c.id === selection.id)
  const faded = filter && group !== filter && !selected
  const { color, dash } = groups[group]
  const horizontal = src.y === dst.y
  const brideTest = subject === 'anne-harburn-1734' && mode === 'family' &&
    ['C199', 'C200', 'C201', 'C192'].includes(id)
  const matchLabel = !horizontal && kind === 'possibly_same_as' &&
    (brideTest || id === 'C164' || id === 'C165' || (id === 'C020' && src.x === dst.x))
  const marriage = kind === 'married_to'
  let path,
    x,
    y,
    extra = '',
    tip
  if (horizontal) {
    const left = Math.min(src.x, dst.x),
      right = Math.max(src.x, dst.x)
    x = (left + right) / 2
    y = src.y
    path = 'M' + (left + WIDTH / 2) + ' ' + y + ' H' + (right - WIDTH / 2)
    if (right - left > 410) {
      y -= HEIGHT / 2 + (marriage ? 52 : 24)
      path = 'M' + left + ' ' + (src.y - HEIGHT / 2) + ' V' + y + ' H' + right + ' V' + (src.y - HEIGHT / 2)
    }
  } else if (bus) {
    x = dst.x
    tip = dst.y - HEIGHT / 2
    y = (tip + bus.y) / 2
    path = 'M' + x + ' ' + bus.y + ' V' + tip
    extra = 'M' + bus.from + ' ' + bus.y + ' H' + bus.to
    if (bus.stem) {
      if (bus.married) extra += ' M' + bus.x + ' ' + (src.y + 14) + ' V' + bus.y
      else
        extra += bus.xs
          .map(
            (px) =>
              ' M' + px + ' ' + (src.y + HEIGHT / 2) + ' V' + (bus.y - 24) + ' H' + bus.x + ' V' + bus.y,
          )
          .join('')
    }
  } else {
    const [a, b] = src.y < dst.y ? [src, dst] : [dst, src]
    const start = a.y + HEIGHT / 2
    const end = b.y - HEIGHT / 2
    const xx = b.x + (offset || 0)
    y = (start + end) / 2 + data.lane
    path = elbow(a.x, start, xx, end, y)
    x = (a.x + xx) / 2
    if (matchLabel) {
      if (!brideTest || src.x === dst.x) y = (start + end) / 2
    } else if (Math.abs(a.x - xx) < 56) {
      x = xx
      y = (end + y) / 2
    }
  }
  return (
    <g className={'wire ' + (selected ? 'selected ' : '') + (faded ? 'dim' : '')} style={{ '--wire': color }}>
      <title>{records.map((c) => c.id + ' · ' + statusLabel(c.status) + ' · ' + c.reason).join('\n')}</title>
      {extra && (
        <>
          <path d={extra} className="rail" />
          <path d={extra} stroke="transparent" strokeWidth="20" pointerEvents="stroke" fill="none" />
        </>
      )}
      <BaseEdge id={id} path={path} interactionWidth={28} style={{ stroke: color, strokeDasharray: dash }} />
      {matchLabel && src.x === dst.x && (
        <rect x={src.x - WIDTH / 2 + 12} y={Math.min(src.y,dst.y) + HEIGHT / 2}
          width={WIDTH - 24} height={Math.abs(dst.y-src.y) - HEIGHT} fill={color} opacity="0.075"
          pointerEvents="none" />
      )}
      <g transform={'translate(' + x + ' ' + y + ')'} className="line-icon">
        {matchLabel ? (
          <>
            <rect x="-71" y="-16" width="142" height="32" rx="16" fill="#fffaff" stroke={color} strokeWidth="1.6" />
            <text textAnchor="middle" y="5" fill="#633f77" fontSize="15" fontWeight="650">Same person?</text>
          </>
        ) : (
        <circle
          r={marriage ? 15 : kind === 'possibly_same_as' ? 12 : 5.5}
          fill="#fffefa"
          stroke={color}
          strokeWidth="1.7"
        />)}
        {marriage && (
          <g fill="none" stroke={color} strokeWidth="1.6">
            <circle cx="-3.2" r="5.1" />
            <circle cx="3.2" r="5.1" />
          </g>
        )}
        {!matchLabel && kind === 'possibly_same_as' && (
          <text y="5" fontSize="15" textAnchor="middle" fill={color} fontWeight="700">
            ?
          </text>
        )}
      </g>
    </g>
  )
}
const nodeTypes = { person: PersonNode },
  edgeTypes = { line: Line }
const nodeOrigin = [0, 0]

function Legend({ filter, setFilter }) {
  const [small, setSmall] = useState(() => window.innerWidth < 600)
  return (
    <div className="legend float">
      <button className="legend-title" onClick={() => setSmall(!small)} aria-expanded={!small}>
        <span>Evidence</span>
        <ChevronDown size={14} style={{ transform: small ? 'rotate(180deg)' : '' }} />
      </button>
      {!small &&
        Object.entries(groups).map(([key, g]) => (
          <button
            key={key}
            className={filter && filter !== key ? 'muted' : ''}
            aria-pressed={filter === key}
            title={'Highlight ' + g.grades.join(', ')}
            onClick={() => setFilter(key === filter ? null : key)}
          >
            <svg width="28" height="12">
              <path d="M1 6H27" stroke={g.color} strokeWidth="2" strokeDasharray={g.dash} />
              <circle cx="14" cy="6" r="3" fill="white" stroke={g.color} strokeWidth="1.6" />
            </svg>
            {g.label}
          </button>
        ))}
      {filter && (
        <button aria-label="Clear highlight" onClick={() => setFilter(null)}>
          <X size={14} />
        </button>
      )}
    </div>
  )
}

export default function Tree(props) {
  const {
    mode,
    group,
    selection,
    subject,
    open,
    showEdge,
    setMode,
    move,
    historyNav,
    canBack,
    canForward,
    close,
  } = props
  const flow = useReactFlow()
  const ref = useRef(null)
  const [filter, setFilter] = useState(null)
  const [zoom, setZoom] = useState(100)
  useOnViewportChange({ onChange: (v) => setZoom(Math.round(v.zoom * 100)) })
  const focusId =
    selection?.type === 'person'
      ? selection.id
      : selection?.type === 'edge'
        ? selection.records.find((c) => c.id === selection.id).object
        : subject
  const focusRef = useRef(focusId)
  focusRef.current = focusId
  function position(all = false, animate = true, center = false) {
    const el = ref.current
    if (!el) return
    const w = el.clientWidth,
      h = el.clientHeight
    const area = bounds(group.positions)
    const fit = Math.min((w - 60) / area.w, (h - 178) / area.h, 1.1)
    const important = group.positions[focusRef.current] || group.positions[subject]
    const compareFamily = mode === 'family' && ['anne-harburn-1734', 'thomas-bidford-child-thomas'].includes(subject) && w >= 900
    const full = mode === 'tree' || center || (!all && !compareFamily && (area.w > 1500 || w < 720))
    let scale = all ? fit : full ? Math.min(w / (w < 620 ? 410 : 910), h / 590, 1) : Math.max(fit, 0.5)
    if (mode === 'tree' && !all && !center && w > 720) scale = Math.min(scale, 0.72)
    scale = Math.max(0.055, scale)
    const point = all || !full ? area : important
    flow.setViewport(
      { x: w / 2 - point.x * scale, y: h / 2 - point.y * scale, zoom: scale },
      { duration: animate ? 320 : 0 },
    )
  }
  const positionRef = useRef()
  positionRef.current = position
  useLayoutEffect(() => {
    const obs = new ResizeObserver(() => positionRef.current(false, false))
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  useLayoutEffect(() => {
    position(false, false)
  }, [group, flow.viewportInitialized])
  useLayoutEffect(() => {
    if (!selection || !group.positions[focusId]) return
    const { x, y, zoom: z } = flow.getViewport(),
      p = group.positions[focusId],
      el = ref.current
    const sx = p.x * z + x,
      sy = p.y * z + y
    if (sx < 130 * z || sx > el.clientWidth - 130 * z || sy < 110 || sy > el.clientHeight - 110 || z < 0.4)
      position(false, true, true)
  }, [focusId, selection])
  return (
    <Controls.Provider value={{ ...props, filter }}>
      <main className="canvas" ref={ref} aria-label="Interactive family tree">
        <ReactFlow
          nodes={group.nodes}
          edges={group.edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          nodeOrigin={nodeOrigin}
          nodesDraggable={false}
          nodesConnectable={false}
          minZoom={0.05}
          maxZoom={1.65}
          zoomOnDoubleClick={false}
          elementsSelectable={false}
          onPaneClick={close}
          onEdgeClick={(_, e) => showEdge(e.data.records, e.id, e.data.bus?.branches)}
          onNodeClick={(_, n) => open(n.id)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return
            const edge = e.target.closest('.react-flow__edge')
            const node = e.target.closest('.react-flow__node')
            if (edge) {
              e.preventDefault()
              const line = group.edges.find((l) => l.id === edge.dataset.id)
              showEdge(line.data.records, line.id, line.data.bus?.branches)
            }
            if (node && node === e.target) {
              e.preventDefault()
              open(node.dataset.id)
            }
          }}
          onInit={() => positionRef.current(false, false)}
        >
          <Background color="#cbd2c9" gap={21} size={1.15} />
        </ReactFlow>
        <div className="top-tools">
          <div className="switch float">
            <button aria-pressed={mode === 'family'} onClick={() => setMode('family')}>
              <GitFork size={17} />
              Family group
            </button>
            <button aria-pressed={mode === 'tree'} onClick={() => setMode('tree')}>
              <Network size={17} />
              Full tree
            </button>
          </div>
          <div className="float nav-tools">
            <button
              title="Previous view"
              aria-label="Previous view"
              disabled={!canBack}
              onClick={() => historyNav(-1)}
            >
              <ArrowLeft size={18} />
            </button>
            <button
              title="Next view"
              aria-label="Next view"
              disabled={!canForward}
              onClick={() => historyNav(1)}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
        <button className="home float" title="Go to Sam Houghton" onClick={() => move('sam', true)}>
          <LocateFixed size={17} />
          Find Sam
        </button>
        <div className="bottom-tools float">
          <button title="Zoom out" aria-label="Zoom out" onClick={() => flow.zoomOut({ duration: 160 })}>
            <Minus size={18} />
          </button>
          <button title="Reset zoom" className="zoom" onClick={() => flow.zoomTo(1, { duration: 160 })}>
            {zoom}%
          </button>
          <button title="Zoom in" aria-label="Zoom in" onClick={() => flow.zoomIn({ duration: 160 })}>
            <Plus size={18} />
          </button>
          <i />
          <button title="Fit tree" aria-label="Fit tree" onClick={() => position(true)}>
            <Maximize size={17} />
          </button>
        </div>
        <Legend filter={filter} setFilter={setFilter} />
      </main>
    </Controls.Provider>
  )
}
