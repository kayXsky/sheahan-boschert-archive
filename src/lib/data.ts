import { dataUrl } from './paths'
import type {
  CodexData,
  CodexIndex,
  EncyclopediaData,
  ProjectIntro,
  YesterdayBookData,
} from '../types'

const cache = new Map<string, Promise<unknown>>()

async function loadJson<T>(file: string): Promise<T> {
  const existing = cache.get(file)
  if (existing) return existing as Promise<T>
  const request = fetch(dataUrl(file)).then(async (response) => {
    if (!response.ok) {
      throw new Error(`Could not load ${file} (${response.status})`)
    }
    return (await response.json()) as T
  })
  cache.set(file, request)
  return request
}

export function loadProjectIntro(): Promise<ProjectIntro> {
  return loadJson<ProjectIntro>('project_intro.json')
}

export function loadEncyclopedia(): Promise<EncyclopediaData> {
  return loadJson<EncyclopediaData>('encyclopedia.json')
}

export function loadYesterdayBook(): Promise<YesterdayBookData> {
  return loadJson<YesterdayBookData>('yesterday_book.json')
}

export async function loadCodex(): Promise<CodexIndex> {
  const data = await loadJson<CodexData>('codex.json')
  return {
    data,
    peopleById: new Map(data.people.map((person) => [person.id, person])),
    documentsById: new Map(data.documents.map((document) => [document.id, document])),
  }
}
