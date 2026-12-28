import { Link, useParams } from 'react-router-dom'
import { CopyLinkButton } from '../components/CopyLinkButton'
import { ErrorState, LoadingState } from '../components/LoadingState'
import { PersonChip } from '../components/PersonChip'
import { StatusBadge } from '../components/StatusBadge'
import { useAsync, useDocumentTitle } from '../hooks'
import { loadCodex, loadYesterdayBook } from '../lib/data'
import { personPublicUrl, SITE_TITLE, storySlug } from '../lib/paths'
import { publicBirthLabel, publicDeathLabel, publicPlaces } from '../lib/privacy'

export function PersonDossierPage() {
  const { slug } = useParams()
  const codex = useAsync(loadCodex, [])
  const yesterday = useAsync(loadYesterdayBook, [])
  const person = slug ? codex.data?.peopleById.get(slug) : undefined
  useDocumentTitle(person ? `${person.name} · ${SITE_TITLE}` : `Family Codex · ${SITE_TITLE}`)

  if (codex.loading) return <LoadingState label="Opening this dossier…" />
  if (codex.error || !codex.data) return <ErrorState message={codex.error ?? 'Codex unavailable'} />
  if (!person) return <ErrorState message="No person in the Codex matches that link." />

  const parents = person.parent_ids.map((id) => codex.data!.peopleById.get(id)).filter(Boolean)
  const spouses = person.spouse_ids.map((id) => codex.data!.peopleById.get(id)).filter(Boolean)
  const children = person.child_ids.map((id) => codex.data!.peopleById.get(id)).filter(Boolean)
  const documents = person.document_ids
    .map((id) => codex.data!.documentsById.get(id))
    .filter(Boolean)
  const stories = (yesterday.data?.stories ?? []).filter((story) => person.linked_story_numbers.includes(story.number))
  const birth = publicBirthLabel(person)
  const death = publicDeathLabel(person)
  const places = publicPlaces(person)

  return (
    <div className="page dossier-page">
      <p className="back-link">
        <Link to="/codex">← Family Codex</Link>
      </p>
      <header className="dossier-hero panel">
        <div>
          <p className="eyebrow">{person.relationship_to_kayla}</p>
          <h1>{person.name}</h1>
          {person.maiden_name ? <p className="lede">Maiden name: {person.maiden_name}</p> : null}
          <div className="chip-row">
            <StatusBadge status={person.verification_status} />
            <span className="badge">{person.branch} branch</span>
            {person.living ? <span className="badge badge-living">Living</span> : null}
            {person.generation != null ? <span className="badge">Generation {person.generation}</span> : null}
          </div>
        </div>
        <div className="dossier-actions">
          <CopyLinkButton slug={person.id} />
          <code>{personPublicUrl(person.id)}</code>
        </div>
      </header>

      <section className="panel">
        <h2>Verified biography</h2>
        <p>{person.bio}</p>
        <p className="muted">{person.verification_note}</p>
        <dl className="fact-grid">
          {birth ? (
            <>
              <dt>Birth</dt>
              <dd>{birth}</dd>
            </>
          ) : null}
          {death ? (
            <>
              <dt>Death</dt>
              <dd>{death}</dd>
            </>
          ) : null}
          {person.living ? (
            <>
              <dt>Privacy</dt>
              <dd>Birth dates and private details for living family members are not published.</dd>
            </>
          ) : null}
        </dl>
        {places.length ? (
          <div>
            <h3>Places</h3>
            <ul>
              {places.map((place) => (
                <li key={`${place.name}-${place.role}`}>
                  {place.name}
                  {place.role ? ` · ${place.role}` : ''}
                  {place.year_range ? ` · ${place.year_range}` : ''}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <section className="panel family-links">
        <h2>Family</h2>
        <FamilyGroup title="Parents" people={parents} />
        <FamilyGroup title="Spouses" people={spouses} />
        <FamilyGroup title="Children" people={children} />
      </section>

      <section className="panel">
        <h2>Tagged documents and source citations</h2>
        {documents.length === 0 ? <p>No tagged documents are attached to this person.</p> : null}
        <div className="stack-list">
          {documents.map((document) =>
            document ? (
              <article key={document.id} className="record-card">
                <div className="person-card-top">
                  <strong>{document.title}</strong>
                  <StatusBadge status={document.status} />
                </div>
                <p>
                  {document.type}
                  {document.date ? ` · ${document.date}` : ''}
                  {document.place ? ` · ${document.place}` : ''}
                </p>
                <p>{document.summary}</p>
                {document.excerpt ? <blockquote>{document.excerpt}</blockquote> : null}
                <p className="source-cite">
                  <strong>Source:</strong> {document.source}
                </p>
              </article>
            ) : null,
          )}
        </div>
      </section>

      <section className="panel">
        <h2>Encyclopedia chapters</h2>
        {person.linked_encyclopedia_chapters.length === 0 ? <p>No encyclopedia chapters are linked yet.</p> : null}
        <div className="chip-row">
          {person.linked_encyclopedia_chapters.map((chapter) => (
            <Link key={chapter} className="person-chip" to={`/encyclopedia/${chapter}`}>
              {chapter}
            </Link>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Yesterday Book stories</h2>
        {stories.length === 0 ? <p>No Yesterday Book stories are linked yet.</p> : null}
        <div className="chip-row">
          {stories.map((story) => (
            <Link key={story.number} className="person-chip" to={`/yesterday-book/${storySlug(story)}`}>
              {story.number}. {story.title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

function FamilyGroup({
  title,
  people,
}: {
  title: string
  people: Array<{ id: string; name: string; living: boolean } | undefined>
}) {
  const present = people.filter(Boolean) as Array<{ id: string; name: string; living: boolean }>
  return (
    <div>
      <h3>{title}</h3>
      {present.length === 0 ? <p className="muted">None recorded</p> : null}
      <div className="chip-row">
        {present.map((person) => (
          <PersonChip key={person.id} person={person} />
        ))}
      </div>
    </div>
  )
}
