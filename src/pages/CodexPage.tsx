import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FamilyTree } from '../components/FamilyTree'
import { ErrorState, LoadingState } from '../components/LoadingState'
import { MigrationMap } from '../components/MigrationMap'
import { StatusBadge } from '../components/StatusBadge'
import { TimelineExplorer } from '../components/TimelineExplorer'
import { useAsync, useDebouncedValue, useDocumentTitle } from '../hooks'
import { loadCodex, loadEncyclopedia, loadYesterdayBook } from '../lib/data'
import { eraLabel, isFeaturedAncestor, personPath, surnameOf, SITE_TITLE } from '../lib/paths'
import type { Person } from '../types'

type CodexTab = 'tree' | 'people' | 'timeline' | 'migrations' | 'mysteries'
type PeopleFilter = 'all' | 'featured' | 'documents' | 'links'

const PAGE_SIZE = 40
const TABS: CodexTab[] = ['tree', 'people', 'timeline', 'migrations', 'mysteries']

export function CodexPage() {
  useDocumentTitle(`Family Codex · ${SITE_TITLE}`)
  const codex = useAsync(loadCodex, [])
  const encyclopedia = useAsync(loadEncyclopedia, [])
  const yesterday = useAsync(loadYesterdayBook, [])
  const [params, setParams] = useSearchParams()
  const requestedTab = params.get('tab') as CodexTab | null
  const tab: CodexTab = requestedTab && TABS.includes(requestedTab) ? requestedTab : 'tree'
  const focusPersonId = params.get('person') ?? undefined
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

  function setTab(next: CodexTab, personId?: string) {
    const nextParams: Record<string, string> = {}
    if (next !== 'tree') nextParams.tab = next
    if (personId) nextParams.person = personId
    setParams(nextParams)
  }

  function inspectOnTree(personId: string) {
    setTab('tree', personId)
  }

  if (codex.loading || encyclopedia.loading || yesterday.loading) {
    return <LoadingState label="Opening the Family Codex…" />
  }
  if (codex.error || !codex.data) return <ErrorState message={codex.error ?? 'Codex unavailable'} />
  if (encyclopedia.error || !encyclopedia.data) {
    return <ErrorState message={encyclopedia.error ?? 'Encyclopedia unavailable'} />
  }
  if (yesterday.error || !yesterday.data) {
    return <ErrorState message={yesterday.error ?? 'The Yesterday Book is unavailable'} />
  }

  return (
    <div className={tab === 'tree' ? 'page codex-page tree-active' : 'page codex-page'}>
      <header className={tab === 'tree' ? 'hero compact tree-hero' : 'hero compact'}>
        <p className="eyebrow">Interactive archive</p>
        <h1>Family Codex</h1>
        {tab === 'tree' ? (
          <p className="hero-subtitle">Pan, zoom, and unfold Kayla Dammerich’s family from her daughters back through the Sheahan and Boschert lines.</p>
        ) : (
          <p className="hero-subtitle">{codex.data.data.perspective}</p>
        )}
      </header>

      <div className="tab-bar" role="tablist">
        {(
          [
            ['tree', 'Interactive Tree'],
            ['people', `All ${codex.data.data.people.length.toLocaleString()} People`],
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

      {tab === 'tree' ? (
        <FamilyTree
          index={codex.data}
          chapters={encyclopedia.data.chapters}
          stories={yesterday.data.stories}
          initialFocusId={focusPersonId}
        />
      ) : null}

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
          <div className="directory-list">
            {visible.map((person) => (
              <article key={person.id} className="directory-row">
                <div>
                  <div className="person-card-top">
                    <Link to={personPath(person.id)}>
                      <strong>{person.name}</strong>
                    </Link>
                    <StatusBadge status={person.verification_status} />
                  </div>
                  <p>
                    {person.relationship_to_kayla} · {person.living ? 'Living' : eraLabel(person)}
                    {person.document_ids.length ? ` · ${person.document_ids.length} documents` : ''}
                  </p>
                </div>
                <div className="chip-row">
                  <button type="button" className="btn btn-gold" onClick={() => inspectOnTree(person.id)}>
                    Inspect on Tree
                  </button>
                  <Link className="btn" to={personPath(person.id)}>
                    Open dossier
                  </Link>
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

      {tab === 'timeline' ? (
        <TimelineExplorer
          events={codex.data.data.timeline}
          peopleById={codex.data.peopleById}
          onInspectPerson={inspectOnTree}
        />
      ) : null}

      {tab === 'migrations' ? (
        <section className="panel">
          <p className="lede">
            Follow the family from German towns and colonial ports to Kentucky, Indiana, Illinois, Missouri, and Florida’s
            Space Coast. Click a route or city to open the ancestors and years behind that journey.
          </p>
          <MigrationMap arcs={codex.data.data.migrations} index={codex.data} onInspectPerson={inspectOnTree} />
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
                    <span key={id} className="chip-row">
                      <Link className="person-chip" to={personPath(id)}>
                        {person.name}
                      </Link>
                      <button type="button" className="btn" onClick={() => inspectOnTree(id)}>
                        Inspect on Tree
                      </button>
                    </span>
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
