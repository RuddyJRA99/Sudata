import type { RoutineBlock } from '../routines/routine.ts'
import type { Workout } from '../routines/workout.ts'

/** Blocks as version 2 of the database stored them. */
interface OldEvent {
  id: string
  name: string
  description: string
  notes: string
}
export type OldBlock =
  | (OldEvent & { type: 'countdown' | 'rest'; durationSeconds: number })
  | (OldEvent & { type: 'repts'; amount: number })
  | { id: string; type: 'repeat'; times: number; children: OldBlock[] }
  | { id: string; type: 'if'; then: OldBlock[]; else: OldBlock[] }

function migrateBlock(block: OldBlock): RoutineBlock[] {
  switch (block.type) {
    case 'if':
      // Conditions no longer exist: their main branch becomes part of the routine.
      return migrateBlocks(block.then.length > 0 ? block.then : block.else)
    case 'repeat':
      return [{ type: 'repeat', times: block.times, children: migrateBlocks(block.children) }]
    case 'rest': {
      // Rests lost their name and description: the latter's text is kept in the notes.
      const { type, description, notes, durationSeconds } = block
      const allNotes = [description, notes].filter(Boolean).join(' - ')
      return [{ type, notes: allNotes, durationSeconds }]
    }
    case 'countdown': {
      const { name, description, notes, durationSeconds } = block
      const weight = { weight: 0, weightUnit: 'kg' as const }
      return [{ type: 'countdown', name, description, notes, ...weight, durationSeconds }]
    }
    case 'repts': {
      const { type, name, description, notes, amount } = block
      const weight = { weight: 0, weightUnit: 'kg' as const }
      return [{ type, name, description, notes, ...weight, minAmount: amount, maxAmount: amount }]
    }
  }
}

export function migrateBlocks(blocks: OldBlock[]): RoutineBlock[] {
  return blocks.flatMap(migrateBlock)
}

/** Removes what versions 3 and 4 still stored: every block's id and the rests' name. */
export function removeOldFields(blocks: RoutineBlock[]): RoutineBlock[] {
  return blocks.map((block) => {
    if (block.type === 'rest') {
      const { type, notes, durationSeconds } = block
      return { type, notes, durationSeconds }
    }
    const { id: _id, ...rest } = block as Exclude<RoutineBlock, { type: 'rest' }> & { id?: string }
    return rest.type === 'repeat' ? { ...rest, children: removeOldFields(rest.children) } : rest
  })
}

/** Versions 3 to 5 stored weightKg instead of a weight and its unit. */
function addWeightUnit<T extends object>(item: T): T {
  if (!('weightKg' in item)) return item
  const { weightKg, ...rest } = item
  return { ...rest, weight: weightKg, weightUnit: 'kg' } as T
}

export function addWeightUnits(blocks: RoutineBlock[]): RoutineBlock[] {
  return blocks.map((block) =>
    block.type === 'repeat'
      ? { ...block, children: addWeightUnits(block.children) }
      : addWeightUnit(block),
  )
}

/** The records and the unfinished runs have copies of the weights too. */
export function addWorkoutWeightUnits({ results, session }: Workout): void {
  results.forEach((set, index) => (results[index] = addWeightUnit(set)))
  session?.steps.forEach((step) => (step.event = addWeightUnit(step.event)))
}
