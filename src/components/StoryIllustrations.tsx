import { Fragment } from 'react'
import { Markdown } from './Markdown'
import { assetUrl } from '../lib/paths'
import type { StoryChapter, StoryIllustration } from '../types'

export function StoryFigure({
  illustration,
  variant = 'chapter',
}: {
  illustration: StoryIllustration
  variant?: 'opening' | 'chapter'
}) {
  return (
    <figure className={`story-illustration story-illustration-${variant}`}>
      <img src={assetUrl(illustration.src)} alt={illustration.alt} loading="lazy" />
      {illustration.caption ? <figcaption>{illustration.caption}</figcaption> : null}
    </figure>
  )
}

export function OpeningIllustrations({ illustrations }: { illustrations?: StoryIllustration[] }) {
  if (!illustrations?.length) return null
  return (
    <div className="story-opening-illustrations">
      {illustrations.map((illustration) => (
        <StoryFigure key={illustration.src} illustration={illustration} variant="opening" />
      ))}
    </div>
  )
}

function markdownBlocks(content: string): string[] {
  return content
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
}

function evenInsertAfterIndexes(blockCount: number, illustrationCount: number): number[] {
  if (blockCount <= 0 || illustrationCount <= 0) return []
  const indexes: number[] = []
  let last = -1
  for (let i = 0; i < illustrationCount; i += 1) {
    let index = Math.round(((i + 1) * blockCount) / (illustrationCount + 1)) - 1
    index = Math.max(0, Math.min(blockCount - 1, index))
    if (index <= last) index = Math.min(blockCount - 1, last + 1)
    indexes.push(index)
    last = index
  }
  return indexes
}

export function IllustratedChapterBody({ chapter }: { chapter: StoryChapter }) {
  const illustrations = chapter.illustrations ?? []
  if (!illustrations.length) {
    return <Markdown content={chapter.content_markdown} />
  }

  const blocks = markdownBlocks(chapter.content_markdown)
  if (!blocks.length) {
    return (
      <>
        {illustrations.map((illustration) => (
          <StoryFigure key={illustration.src} illustration={illustration} />
        ))}
      </>
    )
  }

  if (illustrations.length === 1) {
    const [opening, ...rest] = blocks
    return (
      <>
        <Markdown content={opening} />
        <StoryFigure illustration={illustrations[0]} />
        {rest.length ? <Markdown content={rest.join('\n\n')} /> : null}
      </>
    )
  }

  const insertAfter = evenInsertAfterIndexes(blocks.length, illustrations.length)
  const illustrationsAfter = new Map<number, StoryIllustration[]>()
  illustrations.forEach((illustration, index) => {
    const blockIndex = insertAfter[index] ?? blocks.length - 1
    const list = illustrationsAfter.get(blockIndex) ?? []
    list.push(illustration)
    illustrationsAfter.set(blockIndex, list)
  })

  return (
    <>
      {blocks.map((block, index) => (
        <Fragment key={`${chapter.id}-block-${index}`}>
          <Markdown content={block} />
          {(illustrationsAfter.get(index) ?? []).map((illustration) => (
            <StoryFigure key={illustration.src} illustration={illustration} />
          ))}
        </Fragment>
      ))}
    </>
  )
}
