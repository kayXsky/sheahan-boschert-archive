import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { CodexIndex, MigrationArc } from '../types'
import { LAND_PATHS, MAP_HEIGHT, MAP_LABELS, MAP_WIDTH, project } from '../lib/mapGeo'
import { personPath } from '../lib/paths'
import { StatusBadge } from './StatusBadge'

interface CityPin {
  key: string
  name: string
  lat: number
  lng: number
  arcIds: string[]
}

export function MigrationMap({
  arcs,
  index,
  onInspectPerson,
}: {
  arcs: MigrationArc[]
  index: CodexIndex
  onInspectPerson: (id: string) => void
}) {
  const drawable = useMemo(
    () => arcs.filter((arc) => arc.lat_from != null && arc.lng_from != null && arc.lat_to != null && arc.lng_to != null),
    [arcs],
  )
  const cities = useMemo(() => {
    const map = new Map<string, CityPin>()
    for (const arc of drawable) {
      addCity(map, arc.from, arc.lat_from!, arc.lng_from!, arc.id)
      addCity(map, arc.to, arc.lat_to!, arc.lng_to!, arc.id)
    }
    return [...map.values()]
  }, [drawable])

  const [selectedArcId, setSelectedArcId] = useState<string | null>(null)
  const [selectedCity, setSelectedCity] = useState<string | null>(null)
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 })
  const drag = useRef<{ x: number; y: number; viewX: number; viewY: number } | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const selectedArc = drawable.find((arc) => arc.id === selectedArcId) ?? null
  const cityArcs = selectedCity ? drawable.filter((arc) => arc.from === selectedCity || arc.to === selectedCity) : []
  const highlightedIds = new Set<string>([
    ...(selectedArc ? [selectedArc.id] : []),
    ...cityArcs.map((arc) => arc.id),
  ])

  function clientToMap(event: { clientX: number; clientY: number }) {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0 }
    const rect = svg.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * MAP_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * MAP_HEIGHT,
    }
  }

  return (
    <div className="migration-explorer">
      <div className="migration-map-shell">
        <div className="map-controls">
          <button type="button" className="btn" onClick={() => setView((current) => ({ ...current, scale: Math.min(3, current.scale * 1.2) }))}>
            +
          </button>
          <button type="button" className="btn" onClick={() => setView((current) => ({ ...current, scale: Math.max(0.7, current.scale * 0.84) }))}>
            −
          </button>
          <button type="button" className="btn" onClick={() => setView({ x: 0, y: 0, scale: 1 })}>
            Reset map
          </button>
        </div>
        <svg
          ref={svgRef}
          className="migration-map"
          data-testid="migration-map"
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          role="img"
          aria-label="Interactive migration map of Europe and North America"
          onPointerDown={(event) => {
            if ((event.target as Element).closest('.map-arc, .map-pin')) return
            drag.current = { x: event.clientX, y: event.clientY, viewX: view.x, viewY: view.y }
          }}
          onPointerMove={(event) => {
            if (!drag.current) return
            const start = clientToMap({ clientX: drag.current.x, clientY: drag.current.y })
            const now = clientToMap(event)
            setView((current) => ({
              ...current,
              x: drag.current!.viewX + (now.x - start.x),
              y: drag.current!.viewY + (now.y - start.y),
            }))
          }}
          onPointerUp={() => {
            drag.current = null
          }}
          onWheel={(event) => {
            event.preventDefault()
            const factor = event.deltaY < 0 ? 1.08 : 0.92
            setView((current) => ({ ...current, scale: Math.min(3, Math.max(0.7, current.scale * factor)) }))
          }}
        >
          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#d7e4ef" />
          <g transform={`translate(${view.x} ${view.y}) scale(${view.scale})`}>
            {LAND_PATHS.map((path) => (
              <path key={path.slice(0, 24)} d={path} fill="#efe4cc" stroke="#cbb892" strokeWidth="1.2" />
            ))}
            {MAP_LABELS.map((label) => {
              const point = project(label.lat, label.lng)
              return (
                <text key={label.text} x={point.x} y={point.y} className="map-label">
                  {label.text}
                </text>
              )
            })}
            {drawable.map((arc) => {
              const start = project(arc.lat_from!, arc.lng_from!)
              const end = project(arc.lat_to!, arc.lng_to!)
              const midX = (start.x + end.x) / 2
              const midY = Math.min(start.y, end.y) - Math.max(24, Math.abs(end.x - start.x) * 0.12)
              const inferred = /inferred/i.test(arc.basis)
              const active = highlightedIds.size === 0 || highlightedIds.has(arc.id)
              const path = `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`
              return (
                <g key={arc.id}>
                  <path
                    className="map-arc-hit"
                    d={path}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="14"
                    onClick={() => {
                      setSelectedArcId(arc.id)
                      setSelectedCity(null)
                    }}
                  />
                  <path
                    className={highlightedIds.has(arc.id) ? 'map-arc active' : 'map-arc'}
                    d={path}
                    fill="none"
                    stroke={inferred ? '#7A2E3A' : '#14213D'}
                    strokeWidth={highlightedIds.has(arc.id) ? 2.8 : inferred ? 1.15 : 1.7}
                    strokeDasharray={inferred ? '6 4' : undefined}
                    opacity={active ? 0.9 : 0.18}
                    pointerEvents="none"
                  />
                </g>
              )
            })}
            {cities.map((city) => {
              const point = project(city.lat, city.lng)
              const active = selectedCity === city.name
              return (
                <g
                  key={city.key}
                  className={active ? 'map-pin active' : 'map-pin'}
                  onClick={() => {
                    setSelectedCity(city.name)
                    setSelectedArcId(null)
                  }}
                >
                  <circle cx={point.x} cy={point.y} r={active ? 6 : 3.6} fill={active ? '#7A2E3A' : '#B68D40'} />
                  {active ? (
                    <text x={point.x + 8} y={point.y - 8} className="map-pin-label">
                      {city.name}
                    </text>
                  ) : null}
                </g>
              )
            })}
          </g>
        </svg>
      </div>

      <aside className="migration-detail panel" data-testid="migration-detail">
        {selectedArc ? (
          <JourneyDetail arc={selectedArc} index={index} onInspectPerson={onInspectPerson} />
        ) : selectedCity ? (
          <>
            <p className="eyebrow">City journeys</p>
            <h2>{selectedCity}</h2>
            <p className="lede">{cityArcs.length} recorded routes touch this place.</p>
            <div className="stack-list">
              {cityArcs.map((arc) => (
                <button key={arc.id} type="button" className="journey-pick" onClick={() => setSelectedArcId(arc.id)}>
                  <strong>{arc.label}</strong>
                  <span>
                    {arc.from} → {arc.to} · {arc.era}
                  </span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p className="eyebrow">How to read the map</p>
            <h2>152 family journeys</h2>
            <p>
              Solid navy arcs follow documented journeys. Dashed burgundy arcs are inferred from different places recorded
              for a person. Click an arc or a gold city pin to see the ancestors, years, and stories tied to that route.
            </p>
            <p className="muted">Drag to pan the Atlantic world, and use + / − to zoom toward Europe or the American interior.</p>
          </>
        )}
      </aside>
    </div>
  )
}

function JourneyDetail({
  arc,
  index,
  onInspectPerson,
}: {
  arc: MigrationArc
  index: CodexIndex
  onInspectPerson: (id: string) => void
}) {
  return (
    <>
      <div className="person-card-top">
        <p className="eyebrow">{arc.family_branch} branch</p>
        <StatusBadge status={arc.status} />
      </div>
      <h2>{arc.label}</h2>
      <p className="lede">
        {arc.from} → {arc.to}
      </p>
      <p>
        {arc.era}
        {/inferred/i.test(arc.basis) ? ' · Approximate / inferred route' : ''}
      </p>
      <p>{arc.basis}</p>
      <div className="chip-row">
        {arc.person_ids.map((id) => {
          const person = index.peopleById.get(id)
          if (!person) return null
          return (
            <span key={id} className="chip-row">
              <Link className="person-chip" to={personPath(id)}>
                {person.name}
              </Link>
              <button type="button" className="btn" onClick={() => onInspectPerson(id)}>
                Inspect on Tree
              </button>
            </span>
          )
        })}
      </div>
    </>
  )
}

function addCity(map: Map<string, CityPin>, name: string, lat: number, lng: number, arcId: string) {
  const key = `${name}|${lat.toFixed(2)}|${lng.toFixed(2)}`
  const existing = map.get(key)
  if (existing) {
    if (!existing.arcIds.includes(arcId)) existing.arcIds.push(arcId)
    return
  }
  map.set(key, { key, name, lat, lng, arcIds: [arcId] })
}
