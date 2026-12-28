import { Link } from 'react-router-dom'
import { Markdown } from '../components/Markdown'
import { ErrorState, LoadingState } from '../components/LoadingState'
import { useAsync, useDocumentTitle } from '../hooks'
import { loadYesterdayBook } from '../lib/data'
import { SITE_TITLE, assetUrl, storySlug } from '../lib/paths'

export function YesterdayBookPage() {
  useDocumentTitle(`The Yesterday Book · ${SITE_TITLE}`)
  const book = useAsync(loadYesterdayBook, [])

  if (book.loading) return <LoadingState label="Opening The Yesterday Book…" />
  if (book.error || !book.data) return <ErrorState message={book.error ?? 'The Yesterday Book is unavailable'} />

  const storiesByNumber = new Map(book.data.stories.map((story) => [story.number, story]))

  return (
    <div className="page yesterday-page">
      <section className="hero compact">
        <p className="eyebrow">Four volumes · thirty adventures</p>
        <h1>{book.data.series_intro.title}</h1>
        <div className="hero-subtitle">
          <Markdown content={book.data.series_intro.description} />
        </div>
        <p className="hero-dedication">{book.data.series_intro.dedication}</p>
      </section>

      <section className="home-grid">
        <div className="panel">
          <Markdown content={book.data.series_intro.content_markdown} />
          <Markdown content={book.data.series_intro.character_intro_markdown} />
        </div>
        <figure className="lineup-card">
          <img
            src={assetUrl(book.data.series_intro.character_lineup_image)}
            alt="Alyssa, Raven, Audicy, and Pearl, the four sisters of The Yesterday Book"
          />
          <figcaption>Alyssa, Raven, Audicy, and Pearl—the four sisters of <em>The Yesterday Book</em>.</figcaption>
        </figure>
      </section>

      {book.data.volumes.map((volume) => (
        <section key={volume.volume_number} className="volume-block">
          <div className="volume-head">
            <img src={assetUrl(volume.cover_image)} alt={`Cover of Volume ${volume.volume_number}: ${volume.title}`} />
            <div>
              <p className="eyebrow">Volume {volume.volume_number}</p>
              <h2>{volume.title}</h2>
              <p className="lede">{volume.subtitle}</p>
              <p>{volume.blurb}</p>
            </div>
          </div>
          <div className="cover-gallery">
            {volume.story_numbers.map((number) => {
              const story = storiesByNumber.get(number)
              if (!story) return null
              return (
                <Link key={story.number} to={`/yesterday-book/${storySlug(story)}`} className="cover-card">
                  <img src={assetUrl(story.cover_image)} alt={`Cover of ${story.title}`} />
                  <strong>
                    {story.number}. {story.title}
                  </strong>
                  <span>{story.era}</span>
                </Link>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
