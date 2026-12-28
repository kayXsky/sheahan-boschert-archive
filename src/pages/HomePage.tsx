import { Link } from 'react-router-dom'
import { Markdown } from '../components/Markdown'
import { ErrorState, LoadingState } from '../components/LoadingState'
import { useAsync, useDocumentTitle } from '../hooks'
import { loadCodex, loadEncyclopedia, loadProjectIntro, loadYesterdayBook } from '../lib/data'
import { SITE_TITLE, assetUrl } from '../lib/paths'

export function HomePage() {
  useDocumentTitle(SITE_TITLE)
  const intro = useAsync(loadProjectIntro, [])
  const encyclopedia = useAsync(loadEncyclopedia, [])
  const yesterdayBook = useAsync(loadYesterdayBook, [])
  const codex = useAsync(loadCodex, [])

  if (intro.loading || encyclopedia.loading || yesterdayBook.loading || codex.loading) {
    return <LoadingState />
  }
  if (intro.error || !intro.data) return <ErrorState message={intro.error ?? 'Introduction unavailable'} />
  if (encyclopedia.error || !encyclopedia.data) {
    return <ErrorState message={encyclopedia.error ?? 'Encyclopedia unavailable'} />
  }
  if (yesterdayBook.error || !yesterdayBook.data) {
    return <ErrorState message={yesterdayBook.error ?? 'The Yesterday Book is unavailable'} />
  }
  if (codex.error || !codex.data) return <ErrorState message={codex.error ?? 'Codex unavailable'} />

  const chapterCount = encyclopedia.data.chapters.length
  const sectionCount = encyclopedia.data.chapters.reduce((total, chapter) => total + chapter.sections.length, 0)
  const volumeCount = yesterdayBook.data.volumes.length
  const storyCount = yesterdayBook.data.stories.length
  const peopleCount = codex.data.data.people.length
  const documentCount = codex.data.data.documents.length

  return (
    <div className="page home-page">
      <section className="hero home-hero">
        <h1>{intro.data.title}</h1>
        <p className="hero-dedication">{intro.data.subtitle}</p>
        <p className="hero-lead">{intro.data.lead}</p>
      </section>

      <section className="pillar-grid" aria-label="The three collections in this archive">
        <article className="pillar-card pillar-encyclopedia">
          <p className="pillar-badge">HISTORICAL NONFICTION • SOURCED RESEARCH</p>
          <h2>The Family Encyclopedia</h2>
          <p className="pillar-stat">
            {chapterCount} Chapters • {sectionCount.toLocaleString()} Sections
          </p>
          <p>
            Documented, adult-level family history covering the Sheahan, Boschert, Irwin, Laxton,
            Tiedemann, Close, O&apos;Hare, and related lines—grounded in census records, newspapers,
            church ledgers, and military files, with clear distinctions between proven facts, family
            lore, and open mysteries.
          </p>
          <Link to="/encyclopedia" className="btn btn-gold pillar-cta">
            Read the Encyclopedia →
          </Link>
        </article>

        <article className="pillar-card pillar-yesterday">
          <p className="pillar-badge">HISTORICAL FICTION • CHILDREN&apos;S SERIES</p>
          <h2>The Yesterday Book</h2>
          <p className="pillar-stat">
            {volumeCount} Volumes • {storyCount} Illustrated Stories
          </p>
          <p>
            A time-traveling children&apos;s chapter book series written for Alyssa, Raven, Audicy, and
            Pearl. Each story is fictionalized for young readers and inspired by real ancestors—paired
            with <em>Time Traveler&apos;s Notes</em> and an <em>Author&apos;s Note</em> separating real
            history from storybook fiction.
          </p>
          <Link to="/yesterday-book" className="btn btn-gold pillar-cta">
            Browse the 4 Volumes →
          </Link>
        </article>

        <article className="pillar-card pillar-codex">
          <p className="pillar-badge">GENEALOGY DATABASE • INTERACTIVE TREE &amp; RECORDS</p>
          <h2>The Family Codex</h2>
          <p className="pillar-stat">
            {peopleCount.toLocaleString()} People • {documentCount.toLocaleString()} Tagged Documents
          </p>
          <p>
            The full interactive Sheahan–Boschert family tree and source archive. Search ancestors,
            explore interactive pedigrees, trace migrations and timelines, browse tagged primary
            documents, and copy permanent links for Ancestry.com profiles.
          </p>
          <Link to="/codex" className="btn btn-gold pillar-cta">
            Explore the Family Codex →
          </Link>
        </article>
      </section>

      <section className="home-section about-archive" aria-labelledby="about-archive-heading">
        <div className="panel archival-card">
          <p className="eyebrow">About the archive</p>
          <h2 id="about-archive-heading">About This Archive</h2>
          <Markdown content={intro.data.about_markdown} />
        </div>
      </section>

      <section className="home-section yesterday-feature" aria-labelledby="yesterday-feature-heading">
        <div className="yesterday-feature-grid">
          <div className="panel storybook-card">
            <p className="eyebrow">Children&apos;s Historical Fiction Series</p>
            <h2 id="yesterday-feature-heading">
              Inside <em>The Yesterday Book</em>
            </h2>
            <Markdown content={intro.data.yesterday_book_intro} />
            <p className="fiction-note">{intro.data.yesterday_book_note}</p>
            <Link to="/yesterday-book" className="btn btn-gold">
              Browse the 4 Volumes →
            </Link>
          </div>
          <figure className="lineup-card">
            <img
              src={assetUrl(intro.data.character_lineup_image)}
              alt="Alyssa, Raven, Audicy, and Pearl, the four sisters of The Yesterday Book"
            />
            <figcaption>
              Alyssa, Raven, Audicy, and Pearl—the four sisters of <em>The Yesterday Book</em>.
            </figcaption>
          </figure>
        </div>
      </section>
    </div>
  )
}
