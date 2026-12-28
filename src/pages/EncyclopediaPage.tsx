import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Markdown } from '../components/Markdown'
import { ErrorState, LoadingState } from '../components/LoadingState'
import { PersonChip } from '../components/PersonChip'
import { useAsync, useCloseOnLocationChange, useDebouncedValue, useDocumentTitle } from '../hooks'
import { loadCodex, loadEncyclopedia } from '../lib/data'
import { linkPeopleInMarkdown } from '../lib/markdown'
import { SITE_TITLE } from '../lib/paths'
import type { EncyclopediaChapter } from '../types'

export function EncyclopediaPage() {
  const { chapterSlug } = useParams()
  const encyclopedia = useAsync(loadEncyclopedia, [])
  const codex = useAsync(loadCodex, [])
  const [query, setQuery] = useState('')
  const [tocOpen, setTocOpen] = useState(false)
  const debounced = useDebouncedValue(query)
  const [params] = useSearchParams()
  useCloseOnLocationChange(() => setTocOpen(false))

  const chapters = encyclopedia.data?.chapters ?? []
  const active = chapters.find((chapter) => chapter.id === chapterSlug) ?? null
  useDocumentTitle(
    active ? `${active.title} · Encyclopedia · ${SITE_TITLE}` : `Family Encyclopedia · ${SITE_TITLE}`,
  )

  const filtered = useMemo(() => {
    const needle = debounced.trim().toLowerCase()
    if (!needle) return chapters
    return chapters.filter((chapter) => chapterMatches(chapter, needle))
  }, [chapters, debounced])

  if (encyclopedia.loading) return <LoadingState label="Opening the encyclopedia…" />
  if (encyclopedia.error || !encyclopedia.data) {
    return <ErrorState message={encyclopedia.error ?? 'Encyclopedia unavailable'} />
  }

  const index = chapters.findIndex((chapter) => chapter.id === (active?.id ?? ''))
  const previous = index > 0 ? chapters[index - 1] : null
  const next = index >= 0 && index < chapters.length - 1 ? chapters[index + 1] : null
  const chapterPeople =
    active && codex.data
      ? codex.data.data.people.filter((person) => person.linked_encyclopedia_chapters.includes(active.id))
      : []

  return (
    <div className="page encyclopedia-page">
      <aside className={tocOpen ? 'toc-sidebar open' : 'toc-sidebar'}>
        <div className="toc-head">
          <h2>Contents</h2>
          <button type="button" className="toc-close" onClick={() => setTocOpen(false)}>
            Close
          </button>
        </div>
        <label className="search-field">
          <span>Search chapters</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Keyword, person, or place"
          />
        </label>
        <nav className="toc-list">
          <Link to="/encyclopedia" className={!active ? 'toc-chapter active' : 'toc-chapter'} onClick={() => setTocOpen(false)}>
            Dedication and how to read
          </Link>
          {filtered.map((chapter) => (
            <div key={chapter.id} className="toc-group">
              <Link
                to={`/encyclopedia/${chapter.id}`}
                className={active?.id === chapter.id ? 'toc-chapter active' : 'toc-chapter'}
                onClick={() => setTocOpen(false)}
              >
                <small>
                  {chapter.number}. {chapter.part}
                </small>
                <span className="toc-era">{chapter.era}</span>
                <span className="toc-title">{chapter.title}</span>
              </Link>
              {active?.id === chapter.id
                ? chapter.sections.map((section) => (
                    <Link
                      key={section.id}
                      className={params.get('section') === section.id ? 'toc-section active' : 'toc-section'}
                      to={`/encyclopedia/${chapter.id}?section=${section.id}`}
                      onClick={() => setTocOpen(false)}
                    >
                      {section.title}
                    </Link>
                  ))
                : null}
            </div>
          ))}
        </nav>
      </aside>

      <div className="reading-column">
        <button type="button" className="btn toc-open" onClick={() => setTocOpen(true)}>
          Table of contents
        </button>

        {!active ? (
          <article className="book-page">
            <p className="eyebrow">Family Encyclopedia</p>
            <h1>{encyclopedia.data.title}</h1>
            <p className="lede">{encyclopedia.data.subtitle}</p>
            <Markdown content={encyclopedia.data.intro} />
            <div className="chapter-index">
              {encyclopedia.data.chapters.map((chapter) => (
                <Link key={chapter.id} to={`/encyclopedia/${chapter.id}`} className="chapter-index-card">
                  <small>
                    Chapter {chapter.number} · {chapter.era}
                  </small>
                  <strong>{chapter.title}</strong>
                  <span>{chapter.subtitle}</span>
                </Link>
              ))}
            </div>
          </article>
        ) : (
          <article className="book-page">
            <p className="eyebrow">
              Chapter {active.number} · {active.part} · {active.era}
            </p>
            <h1>{active.title}</h1>
            <p className="lede">{active.subtitle}</p>
            <p className="chapter-summary">{active.summary}</p>

            {chapterPeople.length ? (
              <div className="linked-people">
                <h2>People in this chapter</h2>
                <div className="chip-row">
                  {chapterPeople.map((person) => (
                    <PersonChip key={person.id} person={person} />
                  ))}
                </div>
              </div>
            ) : null}

            {active.sections.map((section) => {
              const linked = linkPeopleInMarkdown(section.content_markdown, chapterPeople)
              const Heading = section.level === 3 ? 'h3' : 'h2'
              return (
                <section key={section.id} id={section.id} className={section.content_markdown.trim() ? 'book-section' : 'book-section heading-only'}>
                  <Heading>{section.title}</Heading>
                  {section.content_markdown.trim() ? <Markdown content={linked} /> : null}
                </section>
              )
            })}

            <div className="pager">
              {previous ? (
                <Link to={`/encyclopedia/${previous.id}`}>← {previous.title}</Link>
              ) : (
                <span />
              )}
              {next ? <Link to={`/encyclopedia/${next.id}`}>{next.title} →</Link> : <span />}
            </div>
          </article>
        )}
      </div>
    </div>
  )
}

function chapterMatches(chapter: EncyclopediaChapter, needle: string): boolean {
  if (
    chapter.title.toLowerCase().includes(needle) ||
    chapter.subtitle.toLowerCase().includes(needle) ||
    chapter.summary.toLowerCase().includes(needle) ||
    chapter.part.toLowerCase().includes(needle) ||
    chapter.era.toLowerCase().includes(needle)
  ) {
    return true
  }
  return chapter.sections.some(
    (section) =>
      section.title.toLowerCase().includes(needle) ||
      section.content_markdown.toLowerCase().includes(needle),
  )
}
