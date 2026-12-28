import { Link } from 'react-router-dom'
import type { CodexIndex, EncyclopediaChapter, Person, YesterdayStory } from '../types'
import { personPath, storySlug } from '../lib/paths'
import { publicBirthLabel, publicDeathLabel, publicPlaces } from '../lib/privacy'
import { CopyLinkButton } from './CopyLinkButton'
import { StatusBadge } from './StatusBadge'

export function PersonDrawer({
  person,
  index,
  chapters,
  stories,
  onClose,
  onRecenter,
}: {
  person: Person
  index: CodexIndex
  chapters: EncyclopediaChapter[]
  stories: YesterdayStory[]
  onClose: () => void
  onRecenter: (id: string) => void
}) {
  const parents = person.parent_ids.map((id) => index.peopleById.get(id)).filter(Boolean) as Person[]
  const spouses = person.spouse_ids.map((id) => index.peopleById.get(id)).filter(Boolean) as Person[]
  const children = person.child_ids.map((id) => index.peopleById.get(id)).filter(Boolean) as Person[]
  const documents = person.document_ids
    .map((id) => index.documentsById.get(id))
    .filter((document) => Boolean(document))
  const linkedStories = stories.filter((story) => person.linked_story_numbers.includes(story.number))
  const linkedChapters = person.linked_encyclopedia_chapters.map((id) => ({
    id,
    title: chapters.find((chapter) => chapter.id === id)?.title ?? id,
  }))
  const birth = publicBirthLabel(person)
  const death = publicDeathLabel(person)
  const places = publicPlaces(person)

  return (
    <aside className="person-drawer" data-testid="person-drawer" aria-label={`${person.name} dossier`}>
      <div className="person-drawer-head">
        <div>
          <p className="eyebrow">{person.relationship_to_kayla || person.branch}</p>
          <h2>{person.name}</h2>
          {person.maiden_name ? <p className="muted">Maiden name: {person.maiden_name}</p> : null}
        </div>
        <button type="button" className="btn" onClick={onClose} aria-label="Close dossier">
          Close
        </button>
      </div>

      <div className="chip-row">
        <StatusBadge status={person.verification_status} />
        <span className="badge">{person.branch} branch</span>
        {person.living ? <span className="badge badge-living">Living</span> : null}
        {person.document_ids.length ? (
          <span className="doc-pill">{person.document_ids.length} documents</span>
        ) : null}
      </div>

      <p className="drawer-bio">{person.bio}</p>
      {person.living ? (
        <p className="muted">Birth dates and private details for living family members are not published.</p>
      ) : (
        <dl className="fact-grid compact">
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
        </dl>
      )}
      {places.length ? (
        <p className="muted">
          {places
            .slice(0, 4)
            .map((place) => place.name)
            .join(' · ')}
        </p>
      ) : null}

      <div className="drawer-actions">
        <CopyLinkButton slug={person.id} />
        <Link className="btn" to={personPath(person.id)}>
          Open Full Dossier
        </Link>
        <button type="button" className="btn" onClick={() => onRecenter(person.id)}>
          Center tree here
        </button>
      </div>

      <FamilyJump title="Parents" people={parents} onRecenter={onRecenter} />
      <FamilyJump title="Spouses" people={spouses} onRecenter={onRecenter} />
      <FamilyJump title="Children" people={children} onRecenter={onRecenter} />

      <section>
        <h3>Tagged documents</h3>
        {documents.length === 0 ? <p className="muted">No tagged documents are attached to this person.</p> : null}
        <div className="drawer-docs">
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
              </article>
            ) : null,
          )}
        </div>
      </section>

      <section>
        <h3>Encyclopedia chapters</h3>
        {linkedChapters.length === 0 ? <p className="muted">No encyclopedia chapters are linked yet.</p> : null}
        <div className="chip-row">
          {linkedChapters.map((chapter) => (
            <Link key={chapter.id} className="person-chip" to={`/encyclopedia/${chapter.id}`}>
              {chapter.title}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h3>Yesterday Book stories</h3>
        {linkedStories.length === 0 ? <p className="muted">No Yesterday Book stories are linked yet.</p> : null}
        <div className="chip-row">
          {linkedStories.map((story) => (
            <Link key={story.number} className="person-chip" to={`/yesterday-book/${storySlug(story)}`}>
              {story.number}. {story.title}
            </Link>
          ))}
        </div>
      </section>
    </aside>
  )
}

function FamilyJump({
  title,
  people,
  onRecenter,
}: {
  title: string
  people: Person[]
  onRecenter: (id: string) => void
}) {
  return (
    <section>
      <h3>{title}</h3>
      {people.length === 0 ? <p className="muted">None recorded</p> : null}
      <div className="chip-row">
        {people.map((person) => (
          <button key={person.id} type="button" className="person-chip jump-chip" onClick={() => onRecenter(person.id)}>
            {person.name}
            {person.living ? <em>Living</em> : null}
          </button>
        ))}
      </div>
    </section>
  )
}
