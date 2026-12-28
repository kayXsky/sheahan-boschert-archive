import type { Person } from '../types'

export const NODE_W = 158
export const NODE_H = 102
export const H_GAP = 16
export const V_GAP = 54
export const INITIAL_ANCESTOR_GENERATIONS = 3

export interface TreeNodeLayout {
  id: string
  x: number
  y: number
  role: 'focus' | 'spouse' | 'child' | 'ancestor'
  generation: number
}

export interface TreeEdgeLayout {
  fromId: string
  toId: string
  kind: 'parent' | 'child' | 'spouse'
}

export interface TreeLayout {
  nodes: TreeNodeLayout[]
  edges: TreeEdgeLayout[]
  width: number
  height: number
  focus: TreeNodeLayout
}

export function defaultExpandedIds(
  focusId: string,
  peopleById: Map<string, Person>,
  ancestorGenerations = INITIAL_ANCESTOR_GENERATIONS,
): Set<string> {
  const expanded = new Set<string>()
  let frontier = [focusId]
  for (let depth = 0; depth < ancestorGenerations; depth += 1) {
    const next: string[] = []
    for (const id of frontier) {
      const person = peopleById.get(id)
      if (!person?.parent_ids.length) continue
      expanded.add(id)
      for (const parentId of person.parent_ids) {
        if (peopleById.has(parentId) && !next.includes(parentId)) next.push(parentId)
      }
    }
    frontier = next
  }
  return expanded
}

export function lineageIds(personId: string, peopleById: Map<string, Person>): Set<string> {
  const ids = new Set<string>([personId])
  const walkUp = (id: string) => {
    const person = peopleById.get(id)
    if (!person) return
    for (const parentId of person.parent_ids) {
      if (ids.has(parentId)) continue
      ids.add(parentId)
      walkUp(parentId)
    }
  }
  const walkDown = (id: string) => {
    const person = peopleById.get(id)
    if (!person) return
    for (const childId of person.child_ids) {
      if (ids.has(childId)) continue
      ids.add(childId)
      walkDown(childId)
    }
  }
  walkUp(personId)
  walkDown(personId)
  const person = peopleById.get(personId)
  if (person) {
    for (const spouseId of person.spouse_ids) ids.add(spouseId)
    for (const parentId of person.parent_ids) ids.add(parentId)
    for (const childId of person.child_ids) ids.add(childId)
  }
  return ids
}

function parentsOf(person: Person, peopleById: Map<string, Person>, expanded: Set<string>): Person[] {
  if (!expanded.has(person.id)) return []
  return person.parent_ids
    .map((id) => peopleById.get(id))
    .filter((parent): parent is Person => Boolean(parent))
}

export function layoutFamilyTree(
  focusId: string,
  peopleById: Map<string, Person>,
  expanded: Set<string>,
): TreeLayout | null {
  const focusPerson = peopleById.get(focusId)
  if (!focusPerson) return null

  const visiting = new Set<string>()

  function measure(id: string): number {
    const person = peopleById.get(id)
    if (!person) return NODE_W
    if (visiting.has(id)) return NODE_W
    visiting.add(id)
    const parents = parentsOf(person, peopleById, expanded)
    const width = parents.length
      ? Math.max(
          NODE_W,
          parents.reduce((sum, parent) => sum + measure(parent.id), 0) + H_GAP * (parents.length - 1),
        )
      : NODE_W
    visiting.delete(id)
    return width
  }

  const ancestorNodes: TreeNodeLayout[] = []
  const edges: TreeEdgeLayout[] = []
  const placed = new Set<string>()

  function placeAncestors(id: string, left: number, generation: number): { x: number; width: number } {
    const person = peopleById.get(id)
    const width = measure(id)
    if (!person) return { x: left, width }
    const parents = parentsOf(person, peopleById, expanded)
    let x = left + (width - NODE_W) / 2
    if (parents.length) {
      let cursor = left
      const parentCenters: number[] = []
      for (const parent of parents) {
        const placedParent = placeAncestors(parent.id, cursor, generation + 1)
        parentCenters.push(placedParent.x + NODE_W / 2)
        cursor += placedParent.width + H_GAP
        edges.push({ fromId: parent.id, toId: id, kind: 'parent' })
      }
      const mid = (Math.min(...parentCenters) + Math.max(...parentCenters)) / 2
      x = mid - NODE_W / 2
    }
    if (!placed.has(id)) {
      ancestorNodes.push({
        id,
        x,
        y: 0,
        role: id === focusId ? 'focus' : 'ancestor',
        generation,
      })
      placed.add(id)
    }
    return { x, width }
  }

  placeAncestors(focusId, 0, 0)

  const maxGeneration = ancestorNodes.reduce((max, node) => Math.max(max, node.generation), 0)
  for (const node of ancestorNodes) {
    node.y = (maxGeneration - node.generation) * (NODE_H + V_GAP)
  }

  const focusNode = ancestorNodes.find((node) => node.id === focusId)
  if (!focusNode) return null

  const spouses = focusPerson.spouse_ids
    .map((id) => peopleById.get(id))
    .filter((person): person is Person => person != null && !placed.has(person.id))
  const spouseNodes: TreeNodeLayout[] = spouses.map((spouse, index) => {
    edges.push({ fromId: focusId, toId: spouse.id, kind: 'spouse' })
    return {
      id: spouse.id,
      x: focusNode.x + (NODE_W + H_GAP) * (index + 1),
      y: focusNode.y,
      role: 'spouse' as const,
      generation: 0,
    }
  })

  const children = focusPerson.child_ids
    .map((id) => peopleById.get(id))
    .filter((person): person is Person => Boolean(person))
  const childRowWidth = children.length ? children.length * NODE_W + (children.length - 1) * H_GAP : 0
  const childStart = focusNode.x + NODE_W / 2 - childRowWidth / 2
  const childY = focusNode.y + NODE_H + V_GAP
  const childNodes: TreeNodeLayout[] = children.map((child, index) => {
    edges.push({ fromId: focusId, toId: child.id, kind: 'child' })
    return {
      id: child.id,
      x: childStart + index * (NODE_W + H_GAP),
      y: childY,
      role: 'child' as const,
      generation: -1,
    }
  })

  const nodes = [...ancestorNodes, ...spouseNodes, ...childNodes]
  const minX = Math.min(...nodes.map((node) => node.x))
  const maxX = Math.max(...nodes.map((node) => node.x + NODE_W))
  const minY = Math.min(...nodes.map((node) => node.y))
  const maxY = Math.max(...nodes.map((node) => node.y + NODE_H))
  const pad = 36
  const shiftX = pad - minX
  const shiftY = pad - minY
  for (const node of nodes) {
    node.x += shiftX
    node.y += shiftY
  }

  return {
    nodes,
    edges,
    width: maxX - minX + pad * 2,
    height: maxY - minY + pad * 2,
    focus: { ...focusNode, x: focusNode.x + shiftX, y: focusNode.y + shiftY },
  }
}

export function canExpandAncestors(person: Person, visibleIds: Set<string>): boolean {
  return person.parent_ids.some((id) => !visibleIds.has(id))
}
