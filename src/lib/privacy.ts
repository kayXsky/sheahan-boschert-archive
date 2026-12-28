import type { Person } from '../types'

export function publicBirthLabel(person: Person): string | null {
  if (person.living) return null
  if (person.birth_date) return person.birth_date
  if (person.birth_year) return String(person.birth_year)
  return null
}

export function publicDeathLabel(person: Person): string | null {
  if (person.living) return null
  if (person.death_date) return person.death_date
  if (person.death_year) return String(person.death_year)
  return null
}

export function publicPlaces(person: Person) {
  if (person.living) return []
  return person.places ?? []
}
