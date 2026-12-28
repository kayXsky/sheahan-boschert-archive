import type { TimelineEvent } from '../types'

export type TimelineEra = 'all' | 'before' | '1600s' | '1700s' | '1800s' | '1900s' | '2000s'
export type TimelineCategory = 'all' | 'military' | 'immigration' | 'milestones' | 'records'

export const TIMELINE_ERAS: { id: TimelineEra; label: string }[] = [
  { id: 'all', label: 'All years' },
  { id: 'before', label: 'Before 1600' },
  { id: '1600s', label: '1600s' },
  { id: '1700s', label: '1700s' },
  { id: '1800s', label: '1800s' },
  { id: '1900s', label: '1900s' },
  { id: '2000s', label: '2000s' },
]

export const TIMELINE_CATEGORIES: { id: TimelineCategory; label: string }[] = [
  { id: 'all', label: 'All categories' },
  { id: 'military', label: 'Military & Wars' },
  { id: 'immigration', label: 'Immigration' },
  { id: 'milestones', label: 'Family Milestones' },
  { id: 'records', label: 'Newspapers & Records' },
]

export function eraForYear(year: number | null): TimelineEra {
  if (year == null) return 'all'
  if (year < 1600) return 'before'
  if (year < 1700) return '1600s'
  if (year < 1800) return '1700s'
  if (year < 1900) return '1800s'
  if (year < 2000) return '1900s'
  return '2000s'
}

export function categoryForEvent(event: TimelineEvent): Exclude<TimelineCategory, 'all'> {
  const text = `${event.title} ${event.description}`.toLowerCase()
  if (
    /\b(war|battle|army|navy|soldier|military|regiment|enlist(?:ed|ment)?|wwi|wwii|civil war|revolution|troops|infantry|pensioner|artillery|cavalry)\b/.test(
      text,
    )
  ) {
    return 'military'
  }
  if (
    /\b(immigra\w*|emigra\w*|arriv(?:e|ed|al)|passenger|ship|voyage|atlantic|steerage|naturaliz\w*|crossed the)\b/.test(
      text,
    )
  ) {
    return 'immigration'
  }
  if (/\b(born|birth|baptis\w*|married|marriage|wedding|died|death|buried|funeral|obituar\w*)\b/.test(text)) {
    return 'milestones'
  }
  return 'records'
}

export function eventMatchesEra(event: TimelineEvent, era: TimelineEra): boolean {
  if (era === 'all') return true
  return eraForYear(event.year) === era
}

export function eventMatchesCategory(event: TimelineEvent, category: TimelineCategory): boolean {
  if (category === 'all') return true
  return categoryForEvent(event) === category
}
