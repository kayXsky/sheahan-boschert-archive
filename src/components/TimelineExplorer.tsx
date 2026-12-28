import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Person, TimelineEvent } from '../types'
import { personPath } from '../lib/paths'
import {
  TIMELINE_CATEGORIES,
  TIMELINE_ERAS,
  categoryForEvent,
  eventMatchesCategory,
  eventMatchesEra,
  type TimelineCategory,
  type TimelineEra,
} from '../lib/timeline'
import { StatusBadge } from './StatusBadge'

const PAGE_SIZE = 36

export function TimelineExplorer({
  events,
  peopleById,
  onInspectPerson,
}: {
  events: TimelineEvent[]
  peopleById: Map<string, Person>
  onInspectPerson: (id: string) => void
}) {
  const [era, setEra] = useState<TimelineEra>('all')
  const [category, setCategory] = useState<TimelineCategory>('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return events.filter((event) => {
      if (!eventMatchesEra(event, era)) return false
      if (!eventMatchesCategory(event, category)) return false
      if (!needle) return true
      return (
        event.title.toLowerCase().includes(needle) ||
        event.description.toLowerCase().includes(needle) ||
        String(event.year ?? '').includes(needle) ||
        event.date.toLowerCase().includes(needle)
      )
    })
  }, [category, era, events, query])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount - 1)
  const visible = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)
  const years = filtered.map((event) => event.year).filter((year): year is number => year != null)
  const minYear = years.length ? Math.min(...years) : null
  const maxYear = years.length ? Math.max(...years) : null

  return (
    <section className="panel timeline-explorer">
      <div className="era-scrubber" role="tablist" aria-label="Timeline eras">
        {TIMELINE_ERAS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={era === item.id ? 'active' : undefined}
            onClick={() => {
              setEra(item.id)
              setPage(0)
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="category-filters">
        {TIMELINE_CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={category === item.id ? 'btn btn-gold' : 'btn'}
            onClick={() => {
              setCategory(item.id)
              setPage(0)
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <label className="search-field">
        <span>Search the timeline</span>
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(0)
          }}
          placeholder="Year, place, or event"
        />
      </label>
      <p className="result-count">
        {filtered.length.toLocaleString()} events
        {minYear != null && maxYear != null ? ` · ${minYear}–${maxYear}` : ''}
      </p>
      <div className="timeline-track" aria-hidden="true">
        {visible.map((event) => (
          <span
            key={event.id}
            className={`timeline-dot cat-${categoryForEvent(event)}`}
            title={`${event.date}: ${event.title}`}
          />
        ))}
      </div>
      <div className="timeline-list">
        {visible.map((event) => (
          <article key={event.id} className="timeline-item">
            <time>{event.date}</time>
            <div>
              <div className="person-card-top">
                <strong>{event.title}</strong>
                <StatusBadge status={event.status} />
              </div>
              <p className="muted">{categoryLabel(categoryForEvent(event))}</p>
              <p>{event.description}</p>
              <div className="chip-row">
                {event.encyclopedia_chapter ? (
                  <Link to={`/encyclopedia/${event.encyclopedia_chapter}`}>Encyclopedia chapter</Link>
                ) : null}
                {event.person_ids.map((id) => {
                  const person = peopleById.get(id)
                  if (!person) return null
                  return (
                    <span key={id} className="chip-row">
                      <Link to={personPath(id)}>{person.name}</Link>
                      <button type="button" className="btn" onClick={() => onInspectPerson(id)}>
                        Inspect on Tree
                      </button>
                    </span>
                  )
                })}
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="pager">
        <button type="button" className="btn" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>
          Previous
        </button>
        <span>
          Page {safePage + 1} of {pageCount}
        </span>
        <button type="button" className="btn" disabled={safePage >= pageCount - 1} onClick={() => setPage(safePage + 1)}>
          Next
        </button>
      </div>
    </section>
  )
}

function categoryLabel(category: Exclude<TimelineCategory, 'all'>): string {
  if (category === 'military') return 'Military & Wars'
  if (category === 'immigration') return 'Immigration'
  if (category === 'milestones') return 'Family Milestones'
  return 'Newspapers & Records'
}
