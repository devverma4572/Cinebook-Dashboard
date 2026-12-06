
import type { Theatre, TheatreScenePosition } from '../types'

const GRID_SPACING = 12

// Default camera is at [18, 18, 22].
const DEFAULT_FACING_ROTATION = Math.atan2(18, 0)

function hashString(value: string): number {
  let hash = 2166136261

  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  return hash >>> 0
}

function getVariation(id: string): number {
  return hashString(id) % 5
}

// Returns the centre of a road-grid block, not a road.
function getBlockCenter(index: number, total: number): number {
  const startIndex = -Math.ceil(total / 2)
  return 6 + (startIndex + index) * GRID_SPACING
}

export function getTheatreSceneLayout(
  theatres: Theatre[]
): Record<string, TheatreScenePosition> {
  const result: Record<string, TheatreScenePosition> = {}

  const sorted = [...theatres].sort((a, b) =>
    a.id.localeCompare(b.id)
  )

  const count = sorted.length
  if (!count) return result

  const columns = Math.ceil(Math.sqrt(count))
  const rows = Math.ceil(count / columns)

  sorted.forEach((theatre, index) => {
    const row = Math.floor(index / columns)
    const column = index % columns

    const itemsInRow = Math.min(columns, count - row * columns)

    result[theatre.id] = {
      x: getBlockCenter(column, itemsInRow),
      y: 0,
      z: getBlockCenter(row, rows),
      rotation: DEFAULT_FACING_ROTATION,
      variation: getVariation(theatre.id),
    }
  })

  return result
}
