import type { MigrationArc } from '../types'

function project(lat: number, lng: number, width: number, height: number) {
  const x = ((lng + 180) / 360) * width
  const y = ((90 - lat) / 180) * height
  return { x, y }
}

export function MigrationMap({ arcs }: { arcs: MigrationArc[] }) {
  const width = 900
  const height = 420
  const drawable = arcs.filter(
    (arc) =>
      arc.lat_from != null && arc.lng_from != null && arc.lat_to != null && arc.lng_to != null,
  )

  return (
    <svg className="migration-map" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Approximate migration map">
      <rect width={width} height={height} fill="#e7eef5" />
      <path d="M0 210 H900" stroke="#c5d0dc" />
      <path d="M450 0 V420" stroke="#c5d0dc" />
      {drawable.map((arc) => {
        const start = project(arc.lat_from!, arc.lng_from!, width, height)
        const end = project(arc.lat_to!, arc.lng_to!, width, height)
        const midX = (start.x + end.x) / 2
        const midY = Math.min(start.y, end.y) - 28
        const inferred = /inferred/i.test(arc.basis)
        return (
          <g key={arc.id}>
            <path
              d={`M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`}
              fill="none"
              stroke={inferred ? '#7A2E3A' : '#14213D'}
              strokeWidth={inferred ? 1.2 : 1.8}
              strokeDasharray={inferred ? '5 4' : undefined}
              opacity="0.75"
            />
            <circle cx={start.x} cy={start.y} r="2.4" fill="#B68D40" />
            <circle cx={end.x} cy={end.y} r="2.4" fill="#14213D" />
          </g>
        )
      })}
    </svg>
  )
}
