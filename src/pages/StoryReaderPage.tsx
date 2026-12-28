import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Markdown } from '../components/Markdown'
import { ErrorState, LoadingState } from '../components/LoadingState'
import { useAsync, useDocumentTitle } from '../hooks'
import { loadYesterdayBook } from '../lib/data'
import { SITE_TITLE, assetUrl, storySlug } from '../lib/paths'

export function StoryReaderPage() {
  const { storySlug: slug } = useParams()
  const [params] = useSearchParams()
  const book = useAsync(loadYesterdayBook, [])
  const story = book.data?.stories.find((item) => storySlug(item) === slug || String(item.number) === slug)
  useDocumentTitle(story ? `${story.title} · ${SITE_TITLE}` : `The Yesterday Book · ${SITE_TITLE}`)

  if (book.loading) return <LoadingState label="Turning the page…" />
  if (book.error || !book.data) return <ErrorState message={book.error ?? 'Story unavailable'} />
  if (!story) return <ErrorState message="That story is not in The Yesterday Book." />

  const stories = book.data.stories
  const index = stories.findIndex((item) => item.number === story.number)
  const previous = index > 0 ? stories[index - 1] : null
  const next = index < stories.length - 1 ? stories[index + 1] : null
  const volume = book.data.volumes.find((item) => item.volume_number === story.volume_number)

  return (
    <div className="page story-page">
      <aside className="story-toc">
        <Link to="/yesterday-book" className="back-link">
          ← All volumes
        </Link>
        <img src={assetUrl(story.cover_image)} alt={`Cover of ${story.title}`} />
        <h2>Chapters</h2>
        <nav>
          {story.chapters.map((chapter) => (
            <Link
              key={chapter.id}
              to={`/yesterday-book/${storySlug(story)}?section=${chapter.id}`}
              className={params.get('section') === chapter.id ? 'active' : undefined}
            >
              {chapter.number}. {chapter.title}
            </Link>
          ))}
          <Link to={`/yesterday-book/${storySlug(story)}?section=author-note`}>Author’s Note</Link>
        </nav>
      </aside>

      <article className="book-page story-reader">
        <p className="eyebrow">
          Volume {story.volume_number}
          {volume ? ` · ${volume.title}` : ''} · {story.era}
        </p>
        <h1>{story.title}</h1>
        <p className="lede">{story.subtitle}</p>
        <p className="chapter-summary">
          {story.location} · {story.word_count.toLocaleString()} words
        </p>
        <p>{story.blurb}</p>

        {story.featured_ancestors.length ? (
          <div className="linked-people">
            <h2>Featured ancestors</h2>
            <ul>
              {story.featured_ancestors.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {story.chapters.map((chapter) => (
          <section key={chapter.id} id={chapter.id} className="book-section">
            <h2>
              Chapter {chapter.number}. {chapter.title}
            </h2>
            <Markdown content={chapter.content_markdown} />
          </section>
        ))}

        <section id="author-note" className="book-section author-note">
          <h2>Author’s Note</h2>
          <Markdown content={story.author_note_markdown} />
        </section>

        <div className="pager">
          {previous ? (
            <Link to={`/yesterday-book/${storySlug(previous)}`}>← {previous.title}</Link>
          ) : (
            <span />
          )}
          {next ? <Link to={`/yesterday-book/${storySlug(next)}`}>{next.title} →</Link> : <span />}
        </div>
      </article>
    </div>
  )
}
