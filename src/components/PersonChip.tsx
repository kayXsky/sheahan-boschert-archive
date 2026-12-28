import { Link } from 'react-router-dom'
import type { Person } from '../types'
import { personPath } from '../lib/paths'
import { StatusBadge } from './StatusBadge'

export function PersonChip({ person }: { person: Pick<Person, 'id' | 'name' | 'living'> }) {
  return (
    <Link className="person-chip" to={personPath(person.id)}>
      <span>{person.name}</span>
      {person.living ? <em>Living</em> : null}
    </Link>
  )
}

export function PersonCard({
  person,
  extra,
}: {
  person: Person
  extra?: string
}) {
  return (
    <Link className="person-card" to={personPath(person.id)}>
      <div className="person-card-top">
        <strong>{person.name}</strong>
        <StatusBadge status={person.verification_status} />
      </div>
      <p>{person.relationship_to_kayla}</p>
      <small>
        {person.living ? 'Living' : extra ?? person.branch}
        {person.document_ids.length ? ` · ${person.document_ids.length} documents` : ''}
      </small>
    </Link>
  )
}
