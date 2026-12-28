import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { CodexIndex, Person } from '../types'
import { KAYLA_ID, personPath } from '../lib/paths'

interface FamilyTreeProps {
  index: CodexIndex
}

export function FamilyTree({ index }: FamilyTreeProps) {
  const [focusId, setFocusId] = useState(KAYLA_ID)
  const [depth, setDepth] = useState(3)
  const focus = index.peopleById.get(focusId) ?? index.peopleById.get(KAYLA_ID)

  const ancestorRows = useMemo(() => {
    if (!focus) return []
    const rows: Person[][] = []
    let current = focus.parent_ids
      .map((id) => index.peopleById.get(id))
      .filter((person): person is Person => Boolean(person))
    for (let level = 1; level < depth; level += 1) {
      const parents: Person[] = []
      for (const person of current) {
        for (const parentId of person.parent_ids) {
          const parent = index.peopleById.get(parentId)
          if (parent && !parents.some((item) => item.id === parent.id)) parents.push(parent)
        }
      }
      if (!parents.length) break
      rows.push(parents)
      current = parents
    }
    return rows.reverse()
  }, [depth, focus, index.peopleById])

  if (!focus) return <p>The family tree could not find a starting person.</p>

  const spouses = focus.spouse_ids.map((id) => index.peopleById.get(id)).filter(Boolean) as Person[]
  const children = focus.child_ids.map((id) => index.peopleById.get(id)).filter(Boolean) as Person[]

  return (
    <div className="tree-explorer">
      <div className="tree-toolbar">
        <p>
          Centered on <strong>{focus.name}</strong>
          {focus.relationship_to_kayla ? ` · ${focus.relationship_to_kayla}` : ''}
        </p>
        <div className="tree-actions">
          <button type="button" className="btn" onClick={() => setFocusId(KAYLA_ID)}>
            Recenter on Kayla
          </button>
          <label>
            Ancestor generations
            <select value={depth} onChange={(event) => setDepth(Number(event.target.value))}>
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={4}>4</option>
              <option value={5}>5</option>
            </select>
          </label>
        </div>
      </div>

      <div className="pedigree">
        <p className="tree-note">Immediate family</p>
        <div className="pedigree-row focus-row">
          <TreeNode person={focus} featured onCenter={() => setFocusId(focus.id)} />
          {spouses.map((spouse) => (
            <TreeNode key={spouse.id} person={spouse} label="Spouse" onCenter={() => setFocusId(spouse.id)} />
          ))}
        </div>
        <div className="pedigree-row">
          {focus.parent_ids.map((parentId) => {
            const parent = index.peopleById.get(parentId)
            return parent ? (
              <TreeNode key={parent.id} person={parent} label="Parent" onCenter={() => setFocusId(parent.id)} />
            ) : null
          })}
        </div>
        {children.length ? (
          <div className="pedigree-row">
            {children.map((child) => (
              <TreeNode key={child.id} person={child} label="Child" onCenter={() => setFocusId(child.id)} />
            ))}
          </div>
        ) : (
          <p className="tree-note">No children recorded for this person.</p>
        )}

        <p className="tree-note">Ancestors fanning upward</p>
        {ancestorRows.map((row, rowIndex) => (
          <div key={`anc-${rowIndex}`} className="pedigree-row">
            {row.map((person) => (
              <TreeNode
                key={`${rowIndex}-${person.id}`}
                person={person}
                onCenter={() => setFocusId(person.id)}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function TreeNode({
  person,
  featured,
  label,
  onCenter,
}: {
  person: Person
  featured?: boolean
  label?: string
  onCenter: () => void
}) {
  return (
    <div className={featured ? 'tree-node featured' : 'tree-node'}>
      {label ? <small>{label}</small> : null}
      <button type="button" onClick={onCenter}>
        {person.name}
      </button>
      <span>{person.living ? 'Living' : person.relationship_to_kayla}</span>
      <Link to={personPath(person.id)}>Open dossier</Link>
    </div>
  )
}
