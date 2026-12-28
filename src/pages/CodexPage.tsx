import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FamilyTree } from '../components/FamilyTree'
import { ErrorState, LoadingState } from '../components/LoadingState'
import { MigrationMap } from '../components/MigrationMap'
import { PersonCard } from '../components/PersonChip'
import { StatusBadge } from '../components/StatusBadge'
import { useAsync, useDebouncedValue, useDocumentTitle } from '../hooks'
import { loadCodex } from '../lib/data'
import { eraLabel, isFeaturedAncestor, personPath, surnameOf, SITE_TITLE } from '../lib/paths'
import type { Person } from '../types'

type CodexTab = 'people' | 'tree' | 'timeline' | 'migrations' | 'mysteries'
type PeopleFilter = 'all' | 'featured' | 'documents' | 'links'

const PAGE_SIZE = 40

export function CodexPage() {
  useDocumentTitle(`Family Codex · ${SITE_TITLE}`)
  const codex = useAsync(loadCodex, [])
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as CodexTab) || 'people'
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<PeopleFilter>('all')
  const [page, setPage] = useState(0)
  const debounced = useDebouncedValue(query)

  const people = codex.data?.data.people ?? []

  const filteredPeople = useMemo(() => {
    const needle = debounced.trim().toLowerCase()
    return people.filter((person) => {
      if (filter === 'featured' && !isFeaturedAncestor(person)) return false
      if (filter === 'documents' && person.document_ids.length === 0) return false
      if (filter === 'links' && person.linked_story_numbers.length === 0 && person.linked_encyclopedia_chapters.length === 0) {
        return false
      }
      if (!needle) return true
      return personMatches(person, needle)
    })
  }, [debounced, filter, people])

  const pageCount = Math.max(1, Math.ceil(filteredPeople.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount - 1)
  const visible = filteredPeople.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)

  function setTab(next: CodexTab) {
    setParams(next === 'people' ? {} : { tab: next })
  }

  if (codex.loading) return <LoadingState label="Opening the Family Codex…" />
  if (codex.error || !codex.data) return <ErrorState message={codex.error ?? 'Codex unavailable'} />

  return (
    <div className="page codex-page">
      <header className="hero compact">
        <p className="eyebrow">Interactive archive</p>
        <h1>Family Codex</h1>
        <p className="hero-subtitle">{codex.data.data.perspective}</p>
      </header>

      <div className="tab-bar" role="tablist">
        {(
          [
            ['people', `People (${codex.data.data.people.length.toLocaleString()})`],
            ['tree', 'Family Tree'],
            ['timeline', `Timeline (${codex.data.data.timeline.length})`],
            ['migrations', `Migrations (${codex.data.data.migrations.length})`],
            ['mysteries', `Open Mysteries (${codex.data.data.open_mysteries.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? 'active' : undefined}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'people' ? (
        <section className="panel">
          <div className="toolbar">
            <label className="search-field grow">
              <span>Search people</span>
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setPage(0)
                }}
                placeholder="Name, surname, place, era, or branch"
              />
            </label>
            <label>
              Filter
              <select
                value={filter}
                onChange={(event) => {
                  setFilter(event.target.value as PeopleFilter)
                  setPage(0)
                }}
              >
                <option value="featured">Featured Ancestors</option>
                <option value="documents">Has Tagged Documents</option>
                <option value="links">Has Encyclopedia/Story Links</option>
                <option value="all">All {people.length.toLocaleString()} People</option>
              </select>
            </label>
          </div>
          <p className="result-count">
            Showing {visible.length} of {filteredPeople.length.toLocaleString()} people
          </p>
          <div className="people-grid">
            {visible.map((person) => (
              <PersonCard key={person.id} person={person} extra={eraLabel(person)} />
            ))}
          </div>
          <div className="pager">
            <button type="button" className="btn" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}>
              Previous
            </button>
            <span>
              Page {safePage + 1} of {pageCount}
            </span>
            <button
              type="button"
              className="btn"
              disabled={safePage >= pageCount - 1}
              onClick={() => setPage(safePage + 1)}
            >
              Next
            </button>
          </div>
        </section>
      ) : null}

      {tab === 'tree' ? (
        <section className="panel">
          <FamilyTree index={codex.data} />
        </section>
      ) : null}

      {tab === 'timeline' ? <TimelinePanel events={codex.data.data.timeline} peopleById={codex.data.peopleById} /> : null}

      {tab === 'migrations' ? (
        <section className="panel">
          <p className="lede">
            Solid navy arcs follow documented journeys. Dashed burgundy arcs are inferred from different places recorded
            for a person; the exact route and date may not survive.
          </p>
          <MigrationMap arcs={codex.data.data.migrations} />
          <div className="stack-list">
            {codex.data.data.migrations.map((arc) => (
              <article key={arc.id} className="record-card">
                <div className="person-card-top">
                  <strong>{arc.label}</strong>
                  <StatusBadge status={arc.status} />
                </div>
                <p>
                  {arc.from} → {arc.to} · {arc.era} · {arc.family_branch}
                </p>
                {/inferred/i.test(arc.basis) ? <p className="approx">Approximate / inferred route</p> : null}
                <p>{arc.basis}</p>
                <div className="chip-row">
                  {arc.person_ids.map((id) => {
                    const person = codex.data!.peopleById.get(id)
                    return person ? (
                      <Link key={id} to={personPath(id)}>
                        {person.name}
                      </Link>
                    ) : null
                  })}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {tab === 'mysteries' ? (
        <section className="stack-list">
          {codex.data.data.open_mysteries.map((mystery) => (
            <article key={mystery.id} className="panel">
              <div className="person-card-top">
                <h2>{mystery.title}</h2>
                <StatusBadge status={mystery.status} />
              </div>
              <p className="lede">{mystery.question}</p>
              <ul>
                {mystery.clues.map((clue) => (
                  <li key={clue}>{clue}</li>
                ))}
              </ul>
              <div className="chip-row">
                {mystery.person_ids.map((id) => {
                  const person = codex.data!.peopleById.get(id)
                  return person ? (
                    <Link key={id} className="person-chip" to={personPath(id)}>
                      {person.name}
                    </Link>
                  ) : null
                })}
              </div>
            </article>
          ))}
        </section>
      ) : null}
    </div>
  )
}

function TimelinePanel({
  events,
  peopleById,
}: {
  events: { id: string; date: string; year: number | null; title: string; description: string; person_ids: string[]; status: string; encyclopedia_chapter: string | null }[]
  peopleById: Map<string, Person>
}) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return events
    return events.filter(
      (event) =>
        event.title.toLowerCase().includes(needle) ||
        event.description.toLowerCase().includes(needle) ||
        String(event.year ?? '').includes(needle) ||
        event.date.toLowerCase().includes(needle),
    )
  }, [events, query])
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount - 1)
  const visible = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)

  return (
    <section className="panel">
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
      <div className="timeline-list">
        {visible.map((event) => (
          <article key={event.id} className="timeline-item">
            <time>{event.date}</time>
            <div>
              <div className="person-card-top">
                <strong>{event.title}</strong>
                <StatusBadge status={event.status} />
              </div>
              <p>{event.description}</p>
              <div className="chip-row">
                {event.encyclopedia_chapter ? (
                  <Link to={`/encyclopedia/${event.encyclopedia_chapter}`}>Encyclopedia chapter</Link>
                ) : null}
                {event.person_ids.map((id) => {
                  const person = peopleById.get(id)
                  return person ? (
                    <Link key={id} to={personPath(id)}>
                      {person.name}
                    </Link>
                  ) : null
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

function personMatches(person: Person, needle: string): boolean {
  const haystack = [
    person.name,
    person.maiden_name ?? '',
    surnameOf(person.name),
    person.branch,
    person.relationship_to_kayla,
    eraLabel(person),
    person.living ? '' : String(person.birth_year ?? ''),
    person.living ? '' : String(person.death_year ?? ''),
    ...(person.living ? [] : person.places.map((place) => place.name)),
  ]
    .join(' ')
    .toLowerCase()
  return haystack.includes(needle)
}
