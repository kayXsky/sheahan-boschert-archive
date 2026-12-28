import type { Person } from '../types'

const NAME_MIN = 8

export function linkPeopleInMarkdown(markdown: string, people: Person[]): string {
  if (!markdown || people.length === 0) return markdown
  const names = people
    .map((person) => person.name.trim())
    .filter((name) => name.length >= NAME_MIN && name.includes(' '))
    .sort((a, b) => b.length - a.length)

  const unique = [...new Set(names)]
  let result = markdown
  for (const name of unique) {
    const person = people.find((item) => item.name === name)
    if (!person) continue
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const pattern = new RegExp(`(?<!\\[)\\b${escaped}\\b(?!\\]\\()`, 'g')
    result = result.replace(pattern, `[${name}](#/codex/person/${person.id})`)
  }
  return result
}

export function rewriteAssetPaths(markdown: string, baseUrl: string): string {
  return markdown.replace(/(!?\[[^\]]*]\()((?:\.\/)?assets\/[^)]+)\)/g, (_match, prefix: string, path: string) => {
    const cleaned = path.replace(/^\.\//, '')
    return `${prefix}${baseUrl}${cleaned})`
  })
}
