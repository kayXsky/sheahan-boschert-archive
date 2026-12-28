import { Link } from 'react-router-dom'
import { Markdown } from '../components/Markdown'
import { ErrorState, LoadingState } from '../components/LoadingState'
import { useAsync, useDocumentTitle } from '../hooks'
import { loadCodex, loadProjectIntro } from '../lib/data'
import { SITE_TITLE, assetUrl } from '../lib/paths'

export function HomePage() {
  useDocumentTitle(SITE_TITLE)
  const intro = useAsync(loadProjectIntro, [])
  const codex = useAsync(loadCodex, [])

  if (intro.loading || codex.loading) return <LoadingState />
  if (intro.error || !intro.data) return <ErrorState message={intro.error ?? 'Introduction unavailable'} />
  if (codex.error || !codex.data) return <ErrorState message={codex.error ?? 'Codex unavailable'} />

  const peopleCount = codex.data.data.people.length
  const documentCount = codex.data.data.documents.length
  const chapterCount = 36
  const volumeCount = 4
  const storyCount = 30

  return (
    <div className="page home-page">
      <section className="hero">
        <p className="eyebrow">A living record for four sisters</p>
        <h1>{intro.data.title}</h1>
        <p className="hero-subtitle">{intro.data.subtitle}</p>
        <p className="hero-dedication">
          Named for John Sheahan and Martha Boschert. Created by Kayla Dammerich for Alyssa, Raven, Audicy, and Pearl.
        </p>
      </section>

      <section className="stats-row" aria-label="Archive statistics">
        <article>
          <strong>{peopleCount.toLocaleString()}</strong>
          <span>people in the Codex</span>
        </article>
        <article>
          <strong>{documentCount.toLocaleString()}</strong>
          <span>tagged documents</span>
        </article>
        <article>
          <strong>{chapterCount}</strong>
          <span>encyclopedia chapters</span>
        </article>
        <article>
          <strong>
            {volumeCount} volumes / {storyCount} stories
          </strong>
          <span>The Yesterday Book</span>
        </article>
      </section>

      <section className="home-grid">
        <div className="panel">
          <Markdown content={intro.data.content_markdown} />
          <p className="privacy-note">{intro.data.privacy_note}</p>
        </div>
        <figure className="lineup-card">
          <img
            src={assetUrl(intro.data.character_lineup_image)}
            alt="The Yesterday Book character lineup: Alyssa, Raven, Audicy, Pearl, and Mom"
          />
          <figcaption>The sisters and Mom, ready for the next page of The Yesterday Book.</figcaption>
        </figure>
      </section>

      <section className="nav-cards">
        <Link to="/encyclopedia" className="nav-card">
          <span>01</span>
          <h2>Family Encyclopedia</h2>
          <p>Thirty-six chapters of sourced family history, from Vera’s 1921 case to the Space Coast.</p>
        </Link>
        <Link to="/yesterday-book" className="nav-card">
          <span>02</span>
          <h2>The Yesterday Book</h2>
          <p>Four omnibus volumes and thirty illustrated adventures grown from real family records.</p>
        </Link>
        <Link to="/codex" className="nav-card">
          <span>03</span>
          <h2>Family Codex</h2>
          <p>
            Search {peopleCount.toLocaleString()} people, walk the pedigree, and open dossiers with tagged documents.
          </p>
        </Link>
        <Link to="/directory" className="nav-card">
          <span>04</span>
          <h2>Ancestor Link Directory</h2>
          <p>Copy permanent GitHub Pages links for Ancestry profiles in one click.</p>
        </Link>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>From the archive shelves</h2>
          <p>Photographs, certificates, and story illustrations held with the family papers.</p>
        </div>
        <div className="highlight-grid">
          {codex.data.data.highlights.map((item) => (
            <figure key={item.path}>
              <img src={assetUrl(item.path)} alt={item.caption} loading="lazy" />
              <figcaption>{item.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  )
}
