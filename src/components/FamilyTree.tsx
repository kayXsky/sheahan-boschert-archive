import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { CodexIndex, EncyclopediaChapter, Person, YesterdayStory } from '../types'
import { eraLabel, KAYLA_ID } from '../lib/paths'
import { canExpandAncestors, defaultExpandedIds, layoutFamilyTree, lineageIds, NODE_H, NODE_W } from '../lib/treeLayout'
import { useCloseOnLocationChange } from '../hooks'
import { PersonDrawer } from './PersonDrawer'
import { StatusBadge } from './StatusBadge'

interface FamilyTreeProps {
  index: CodexIndex
  chapters: EncyclopediaChapter[]
  stories: YesterdayStory[]
  initialFocusId?: string
}

interface ViewState {
  x: number
  y: number
  scale: number
}

const MIN_SCALE = 0.28
const MOBILE_MIN_SCALE = 0.14
const MAX_SCALE = 2.2

function minScaleForViewport() {
  return window.matchMedia('(max-width: 960px)').matches ? MOBILE_MIN_SCALE : MIN_SCALE
}

export function FamilyTree({ index, chapters, stories, initialFocusId }: FamilyTreeProps) {
  const startId = initialFocusId && index.peopleById.has(initialFocusId) ? initialFocusId : KAYLA_ID
  const [focusId, setFocusId] = useState(startId)
  const [expanded, setExpanded] = useState(() => defaultExpandedIds(startId, index.peopleById))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [view, setView] = useState<ViewState>({ x: 24, y: 24, scale: 1 })
  useCloseOnLocationChange(() => setSelectedId(null))
  const [animate, setAnimate] = useState(false)
  const canvasRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef(view)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const drag = useRef<{ x: number; y: number; viewX: number; viewY: number; moved: boolean } | null>(null)
  const pinch = useRef<{ distance: number; scale: number; cx: number; cy: number } | null>(null)

  viewRef.current = view

  const layout = useMemo(
    () => layoutFamilyTree(focusId, index.peopleById, expanded),
    [expanded, focusId, index.peopleById],
  )
  const visibleIds = useMemo(() => new Set(layout?.nodes.map((node) => node.id) ?? []), [layout])
  const highlight = useMemo(
    () => (selectedId ? lineageIds(selectedId, index.peopleById) : new Set<string>()),
    [index.peopleById, selectedId],
  )
  const selected = selectedId ? index.peopleById.get(selectedId) : undefined
  const focus = index.peopleById.get(focusId)

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (needle.length < 1) return []
    return index.data.people
      .filter(
        (person) =>
          person.name.toLowerCase().includes(needle) ||
          (person.maiden_name ?? '').toLowerCase().includes(needle),
      )
      .slice(0, 12)
  }, [index.data.people, query])

  const fitToScreen = useCallback(
    (smooth = true) => {
      const canvas = canvasRef.current
      if (!canvas || !layout) return
      const stacked = window.matchMedia('(max-width: 960px)').matches
      const padX = stacked ? 16 : 28
      const padTop = stacked ? 48 : 118
      const padBottom = stacked ? 28 : 52
      const availW = Math.max(120, canvas.clientWidth - padX * 2)
      const availH = Math.max(120, canvas.clientHeight - padTop - padBottom)
      const scale = Math.min(MAX_SCALE, Math.max(minScaleForViewport(), Math.min(availW / layout.width, availH / layout.height)))
      const x = (canvas.clientWidth - layout.width * scale) / 2
      const y = padTop + (availH - layout.height * scale) / 2
      setAnimate(smooth)
      setView({ x, y, scale })
    },
    [layout],
  )

  const recenter = useCallback(
    (id: string) => {
      if (!index.peopleById.has(id)) return
      setFocusId(id)
      setExpanded(defaultExpandedIds(id, index.peopleById))
      setSelectedId(id)
      setQuery('')
    },
    [index.peopleById],
  )

  useEffect(() => {
    if (initialFocusId && index.peopleById.has(initialFocusId) && initialFocusId !== focusId) {
      recenter(initialFocusId)
    }
    // Only react to inbound navigation, not every local recenter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFocusId])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => fitToScreen(false))
    return () => window.cancelAnimationFrame(frame)
  }, [fitToScreen, focusId])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const observer = new ResizeObserver(() => fitToScreen(false))
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [fitToScreen])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const rect = canvas.getBoundingClientRect()
      const cursorX = event.clientX - rect.left
      const cursorY = event.clientY - rect.top
      const current = viewRef.current
      const factor = event.deltaY < 0 ? 1.08 : 0.92
      const nextScale = Math.min(MAX_SCALE, Math.max(minScaleForViewport(), current.scale * factor))
      const worldX = (cursorX - current.x) / current.scale
      const worldY = (cursorY - current.y) / current.scale
      setAnimate(false)
      setView({
        scale: nextScale,
        x: cursorX - worldX * nextScale,
        y: cursorY - worldY * nextScale,
      })
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function zoomBy(factor: number) {
    const canvas = canvasRef.current
    if (!canvas) return
    const current = viewRef.current
    const nextScale = Math.min(MAX_SCALE, Math.max(minScaleForViewport(), current.scale * factor))
    const cx = canvas.clientWidth / 2
    const cy = canvas.clientHeight / 2
    const worldX = (cx - current.x) / current.scale
    const worldY = (cy - current.y) / current.scale
    setAnimate(true)
    setView({
      scale: nextScale,
      x: cx - worldX * nextScale,
      y: cy - worldY * nextScale,
    })
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement
    if (target.closest('button, a, input, .tree-search, .tree-controls, .person-drawer')) return
    canvasRef.current?.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.current.size === 1) {
      drag.current = {
        x: event.clientX,
        y: event.clientY,
        viewX: viewRef.current.x,
        viewY: viewRef.current.y,
        moved: false,
      }
    }
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = {
        distance: Math.hypot(a.x - b.x, a.y - b.y),
        scale: viewRef.current.scale,
        cx: (a.x + b.x) / 2,
        cy: (a.y + b.y) / 2,
      }
      drag.current = null
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (pointers.current.size === 2 && pinch.current && canvasRef.current) {
      const [a, b] = [...pointers.current.values()]
      const distance = Math.hypot(a.x - b.x, a.y - b.y)
      const rect = canvasRef.current.getBoundingClientRect()
      const cx = (a.x + b.x) / 2 - rect.left
      const cy = (a.y + b.y) / 2 - rect.top
      const nextScale = Math.min(MAX_SCALE, Math.max(minScaleForViewport(), pinch.current.scale * (distance / pinch.current.distance)))
      const current = viewRef.current
      const worldX = (cx - current.x) / current.scale
      const worldY = (cy - current.y) / current.scale
      setAnimate(false)
      setView({
        scale: nextScale,
        x: cx - worldX * nextScale,
        y: cy - worldY * nextScale,
      })
      return
    }
    if (!drag.current) return
    const dx = event.clientX - drag.current.x
    const dy = event.clientY - drag.current.y
    if (Math.hypot(dx, dy) > 3) drag.current.moved = true
    setAnimate(false)
    setView({
      ...viewRef.current,
      x: drag.current.viewX + dx,
      y: drag.current.viewY + dy,
    })
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    drag.current = null
  }

  if (!layout || !focus) return <p>The family tree could not find a starting person.</p>

  const nodeById = new Map(layout.nodes.map((node) => [node.id, node]))

  return (
    <div className="codex-tree-stage">
      <div className="tree-search" data-testid="tree-search">
        <label>
          <span>Jump to a person</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search all ${index.data.people.length.toLocaleString()} names`}
            aria-label="Search the family tree"
          />
        </label>
        {matches.length ? (
          <ul className="tree-search-results">
            {matches.map((person) => (
              <li key={person.id}>
                <button type="button" onClick={() => recenter(person.id)}>
                  <strong>{person.name}</strong>
                  <small>{person.relationship_to_kayla}</small>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="tree-controls" data-testid="tree-controls">
        <button type="button" className="btn" onClick={() => zoomBy(1.15)} aria-label="Zoom in">
          +
        </button>
        <button type="button" className="btn" onClick={() => zoomBy(0.87)} aria-label="Zoom out">
          −
        </button>
        <button type="button" className="btn" onClick={() => fitToScreen(true)}>
          Reset View
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            recenter(KAYLA_ID)
          }}
        >
          Center on Kayla
        </button>
        <button type="button" className="btn" onClick={() => fitToScreen(true)}>
          Fit to Screen
        </button>
      </div>

      <p className="tree-canvas-caption">
        Centered on <strong>{focus.name}</strong>
        {focus.relationship_to_kayla ? ` · ${focus.relationship_to_kayla}` : ''}. Drag to pan, scroll to zoom, and tap
        + to unfold earlier generations.
      </p>

      <div
        ref={canvasRef}
        className="tree-canvas"
        data-testid="tree-canvas"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          className={animate ? 'tree-world animate' : 'tree-world'}
          style={{
            width: layout.width,
            height: layout.height,
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          }}
        >
          <svg className="tree-edges" width={layout.width} height={layout.height} aria-hidden="true">
            {layout.edges.map((edge) => {
              const from = nodeById.get(edge.fromId)
              const to = nodeById.get(edge.toId)
              if (!from || !to) return null
              const active = highlight.has(edge.fromId) && highlight.has(edge.toId)
              if (edge.kind === 'spouse') {
                const y = from.y + NODE_H / 2
                return (
                  <line
                    key={`${edge.fromId}-${edge.toId}`}
                    x1={from.x + NODE_W}
                    y1={y}
                    x2={to.x}
                    y2={y}
                    className={active ? 'tree-edge active' : 'tree-edge'}
                  />
                )
              }
              const parent = edge.kind === 'parent' ? from : to
              const child = edge.kind === 'parent' ? to : from
              const x1 = parent.x + NODE_W / 2
              const y1 = parent.y + NODE_H
              const x2 = child.x + NODE_W / 2
              const y2 = child.y
              const midY = (y1 + y2) / 2
              return (
                <path
                  key={`${edge.kind}-${edge.fromId}-${edge.toId}`}
                  d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                  className={active ? 'tree-edge active' : 'tree-edge'}
                />
              )
            })}
          </svg>

          {layout.nodes.map((node) => {
            const person = index.peopleById.get(node.id)
            if (!person) return null
            return (
              <TreeCard
                key={`${node.role}-${node.id}`}
                person={person}
                x={node.x}
                y={node.y}
                featured={node.role === 'focus'}
                selected={selectedId === node.id}
                dimmed={Boolean(selectedId) && !highlight.has(node.id)}
                expandable={canExpandAncestors(person, visibleIds)}
                onSelect={() => setSelectedId(person.id)}
                onExpand={() => {
                  setExpanded((current) => {
                    const next = new Set(current)
                    next.add(person.id)
                    return next
                  })
                }}
              />
            )
          })}
        </div>
      </div>

      {selected ? (
        <PersonDrawer
          person={selected}
          index={index}
          chapters={chapters}
          stories={stories}
          onClose={() => setSelectedId(null)}
          onRecenter={recenter}
        />
      ) : null}
    </div>
  )
}

function TreeCard({
  person,
  x,
  y,
  featured,
  selected,
  dimmed,
  expandable,
  onSelect,
  onExpand,
}: {
  person: Person
  x: number
  y: number
  featured: boolean
  selected: boolean
  dimmed: boolean
  expandable: boolean
  onSelect: () => void
  onExpand: () => void
}) {
  const branch = person.branch.toLowerCase()
  return (
    <div
      className={[
        'tree-card',
        `branch-${branch}`,
        featured ? 'featured' : '',
        selected ? 'selected' : '',
        dimmed ? 'dimmed' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ width: NODE_W, height: NODE_H, transform: `translate(${x}px, ${y}px)` }}
      data-person-id={person.id}
      data-person-name={person.name}
    >
      <button type="button" className="tree-card-main" onClick={onSelect}>
        <strong>{person.name}</strong>
        <span>{person.living ? 'Living' : eraLabel(person)}</span>
        <span className="tree-card-meta">
          <StatusBadge status={person.verification_status} />
          {person.document_ids.length ? <em className="doc-pill">{person.document_ids.length}</em> : null}
        </span>
      </button>
      {expandable ? (
        <button
          type="button"
          className="tree-expand"
          aria-label={`Show parents of ${person.name}`}
          onClick={(event) => {
            event.stopPropagation()
            onExpand()
          }}
        >
          +
        </button>
      ) : null}
    </div>
  )
}
