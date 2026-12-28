export type VerificationStatus = 'Proven' | 'Family Legend' | 'Open Mystery' | string

export interface ProjectIntro {
  title: string
  subtitle: string
  lead: string
  about_markdown: string
  yesterday_book_intro: string
  yesterday_book_note: string
  character_lineup_image: string
  character_lineup_caption: string
  privacy_note: string
}

export interface EncyclopediaSection {
  id: string
  title: string
  content_markdown: string
  level: number
}

export interface EncyclopediaChapter {
  id: string
  number: number
  title: string
  subtitle: string
  era: string
  part: string
  sections: EncyclopediaSection[]
  summary: string
}

export interface EncyclopediaData {
  title: string
  subtitle: string
  intro: string
  chapters: EncyclopediaChapter[]
}

export interface StoryIllustration {
  src: string
  alt: string
  caption?: string
}

export interface StoryChapter {
  id: string
  number: number
  title: string
  content_markdown: string
  illustrations?: StoryIllustration[]
}

export interface YesterdayStory {
  number: number
  volume_number: number
  title: string
  subtitle: string
  era: string
  location: string
  word_count: number
  cover_image: string
  blurb: string
  chapters: StoryChapter[]
  author_note_markdown: string
  time_traveler_notes_count: number
  featured_ancestors: string[]
  opening_illustrations?: StoryIllustration[]
}

export interface YesterdayVolume {
  volume_number: number
  title: string
  subtitle: string
  cover_image: string
  blurb: string
  story_numbers: number[]
}

export interface YesterdayCharacter {
  name: string
  role: string
  description: string
}

export interface YesterdayBookData {
  series_intro: {
    title: string
    description: string
    content_markdown: string
    dedication: string
    characters: YesterdayCharacter[]
    character_intro: string
    character_lineup_image: string
    character_intro_markdown: string
  }
  volumes: YesterdayVolume[]
  stories: YesterdayStory[]
}

export interface Place {
  name: string
  role: string
  year_range: string | null
  lat: number | null
  lng: number | null
  coordinate_precision: string | null
}

export interface Person {
  id: string
  name: string
  maiden_name: string | null
  living: boolean
  generation: number | null
  branch: string
  relationship_to_kayla: string
  birth_year: number | null
  birth_date: string | null
  death_year: number | null
  death_date: string | null
  places: Place[]
  parent_ids: string[]
  spouse_ids: string[]
  child_ids: string[]
  bio: string
  verification_status: VerificationStatus
  verification_note: string
  linked_story_numbers: number[]
  linked_encyclopedia_chapters: string[]
  document_ids: string[]
  ancestry_id: string | null
  gedcom_id: string | null
  sex: string | null
}

export interface ArchiveDocument {
  id: string
  title: string
  type: string
  date: string | null
  year: number | null
  place: string | null
  status: VerificationStatus
  summary: string
  excerpt: string
  source: string
  person_ids: string[]
  story_numbers: number[]
  encyclopedia_chapters: string[]
}

export interface TimelineEvent {
  id: string
  date: string
  year: number | null
  title: string
  description: string
  person_ids: string[]
  document_ids: string[]
  status: VerificationStatus
  encyclopedia_chapter: string | null
}

export interface MigrationArc {
  id: string
  from: string
  to: string
  lat_from: number | null
  lng_from: number | null
  lat_to: number | null
  lng_to: number | null
  era: string
  family_branch: string
  label: string
  person_ids: string[]
  status: VerificationStatus
  basis: string
}

export interface OpenMystery {
  id: string
  title: string
  question: string
  status: VerificationStatus
  clues: string[]
  person_ids: string[]
  document_ids: string[]
  story_numbers: number[]
  encyclopedia_chapters: string[]
}

export interface HighlightImage {
  path: string
  caption: string
  type: string
  encyclopedia_chapter: string | null
  person_ids: string[]
  document_ids: string[]
}

export interface CodexData {
  title: string
  perspective: string
  people: Person[]
  documents: ArchiveDocument[]
  timeline: TimelineEvent[]
  migrations: MigrationArc[]
  open_mysteries: OpenMystery[]
  highlights: HighlightImage[]
}

export interface CodexIndex {
  data: CodexData
  peopleById: Map<string, Person>
  documentsById: Map<string, ArchiveDocument>
}
