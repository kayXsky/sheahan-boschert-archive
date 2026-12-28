import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CopyLinkButton } from '../components/CopyLinkButton'
import { ErrorState, LoadingState } from '../components/LoadingState'
import { useAsync, useDebouncedValue, useDocumentTitle } from '../hooks'
import { loadCodex } from '../lib/data'
import { personPath, personPublicUrl, SITE_TITLE } from '../lib/paths'
import type { Person } from '../types'

export function DirectoryPage() {
  useDocumentTitle(`Ancestor Link Directory · ${SITE_TITLE}`)
  const codex = useAsync(loadCodex, [])
  const [query, setQuery] = useState('')
  const debounced = useDebouncedValue(query)

  const directory = useMemo(() => {
    const people = (codex.data?.data.people ?? []).filter(
      (person) =>
        person.document_ids.length > 0 ||
        person.linked_story_numbers.length > 0 ||
        person.linked_encyclopedia_chapters.length > 0,
    )
    const needle = debounced.trim().toLowerCase()
    const filtered = needle
      ? people.filter(
          (person) =>
            person.name.toLowerCase().includes(needle) ||
            person.relationship_to_kayla.toLowerCase().includes(needle) ||
            person.branch.toLowerCase().includes(needle),
        )
      : people
    return filtered.sort((a, b) => a.name.localeCompare(b.name))
  }, [codex.data, debounced])

  if (codex.loading) return <LoadingState label="Preparing the link directory…" />
  if (codex.error || !codex.data) return <ErrorState message={codex.error ?? 'Directory unavailable'} />

  function download(filename: string, content: string, type: string) {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
  }

  function exportCsv() {
    const rows = [
      ['Name', 'Relationship', 'Documents', 'Stories', 'Encyclopedia chapters', 'Permanent URL'],
      ...directory.map((person) => [
        person.name,
        person.relationship_to_kayla,
        String(person.document_ids.length),
        person.linked_story_numbers.join(' '),
        person.linked_encyclopedia_chapters.join(' '),
        personPublicUrl(person.id),
      ]),
    ]
    const csv = rows.map((row) => row.map(csvEscape).join(',')).join('\n')
    download('sheahan-boschert-ancestor-links.csv', csv, 'text/csv')
  }

  function exportMarkdown() {
    const lines = [
      `# ${SITE_TITLE} — Ancestor Link Directory`,
      '',
      ...directory.map(
        (person) =>
          `- [${person.name}](${personPublicUrl(person.id)}) — ${person.relationship_to_kayla}; ${person.document_ids.length} documents`,
      ),
    ]
    download('sheahan-boschert-ancestor-links.md', lines.join('\n'), 'text/markdown')
  }

  return (
    <div className="page directory-page">
      <header className="hero compact">
        <p className="eyebrow">Permanent GitHub Pages links</p>
        <h1>Ancestor Link Directory</h1>
        <p className="hero-subtitle">
          People with tagged documents, encyclopedia chapters, or Yesterday Book stories. Copy a link and paste it onto
          the matching Ancestry profile.
        </p>
      </header>

      <section className="panel">
        <div className="toolbar">
          <label className="search-field grow">
            <span>Search the directory</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or relationship" />
          </label>
          <button type="button" className="btn" onClick={exportCsv}>
            Export CSV
          </button>
          <button type="button" className="btn" onClick={exportMarkdown}>
            Export Markdown
          </button>
        </div>
        <p className="result-count">{directory.length.toLocaleString()} people</p>
        <div className="directory-list">
          {directory.map((person) => (
            <DirectoryRow key={person.id} person={person} />
          ))}
        </div>
      </section>
    </div>
  )
}

function DirectoryRow({ person }: { person: Person }) {
  return (
    <article className="directory-row">
      <div>
        <Link to={personPath(person.id)}>
          <strong>{person.name}</strong>
        </Link>
        <p>
          {person.relationship_to_kayla} · {person.document_ids.length} documents
          {person.linked_story_numbers.length ? ` · ${person.linked_story_numbers.length} stories` : ''}
        </p>
        <code>{personPublicUrl(person.id)}</code>
      </div>
      <CopyLinkButton slug={person.id} label="Copy link" />
    </article>
  )
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`
  return value
}
