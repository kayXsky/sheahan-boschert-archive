export const SITE_TITLE = 'The Sheahan–Boschert Family Archive'
export const PUBLIC_ORIGIN = 'https://kayxsky.github.io/sheahan-boschert-archive'
export const KAYLA_ID = 'p-kayla-boschert-sheahan-659617'

export function assetUrl(path: string): string {
  const cleaned = path.replace(/^\.\//, '').replace(/^\/+/, '')
  const relative = cleaned.startsWith('assets/') ? cleaned : `assets/${cleaned}`
  return `${import.meta.env.BASE_URL}${relative}`
}

export function dataUrl(file: string): string {
  return `${import.meta.env.BASE_URL}data/${file}`
}

export function personPath(slug: string): string {
  return `/codex/person/${slug}`
}

export function personPublicUrl(slug: string): string {
  return `${PUBLIC_ORIGIN}/#/codex/person/${slug}`
}

export function storySlug(story: { number: number; title: string }): string {
  const title = story.title
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `story-${String(story.number).padStart(2, '0')}-${title}`
}

export function surnameOf(name: string): string {
  const parts = name.trim().split(/\s+/)
  return parts[parts.length - 1] ?? name
}

export function isFeaturedAncestor(person: {
  linked_story_numbers: number[]
  linked_encyclopedia_chapters: string[]
}): boolean {
  return person.linked_story_numbers.length > 0 || person.linked_encyclopedia_chapters.length > 0
}

export function eraLabel(person: {
  living: boolean
  birth_year: number | null
  death_year: number | null
}): string {
  if (person.living) return 'Living'
  if (person.birth_year && person.death_year) return `${person.birth_year}–${person.death_year}`
  if (person.birth_year) return `b. ${person.birth_year}`
  if (person.death_year) return `d. ${person.death_year}`
  return 'Era unrecorded'
}
