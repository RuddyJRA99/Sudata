import { expect, it } from 'vitest'
import type { RoutineBlock } from '../routines/routine.ts'
import type { Workout } from '../routines/workout.ts'
import {
  addWeightUnits,
  addWorkoutWeightUnits,
  migrateBlocks,
  removeOldFields,
  type OldBlock,
} from './migrateBlocks.ts'

const repts = (id: string): OldBlock => ({
  id, type: 'repts', name: id, description: 'd', notes: 'n', amount: 10,
})
const migrated = (name: string) => ({
  type: 'repts', name, description: 'd', notes: 'n', minAmount: 10, maxAmount: 10, weight: 0, weightUnit: 'kg',
})

it('converts the blocks of version 2 without losing the exercises', () => {
  const blocks: OldBlock[] = [
    {
      id: 'repeat',
      type: 'repeat',
      times: 3,
      children: [
        repts('a'),
        { id: 'if1', type: 'if', then: [repts('b')], else: [repts('c')] },
        { id: 'if2', type: 'if', then: [], else: [repts('d')] },
      ],
    },
    { id: 'r', type: 'rest', name: 'Rest', description: 'Walk', notes: 'Slow', durationSeconds: 60 },
    { id: 'p', type: 'countdown', name: 'Plank', description: '', notes: '', durationSeconds: 30 },
  ]
  expect(migrateBlocks(blocks)).toEqual([
    { type: 'repeat', times: 3, children: [migrated('a'), migrated('b'), migrated('d')] },
    { type: 'rest', notes: 'Walk - Slow', durationSeconds: 60 },
    { type: 'countdown', name: 'Plank', description: '', notes: '', durationSeconds: 30, weight: 0, weightUnit: 'kg' },
  ])
})

it('removes the ids and the name of the rests, also inside repeats', () => {
  const rest = { type: 'rest' as const, notes: 'Slow', durationSeconds: 60 }
  const plank = {
    type: 'countdown' as const, name: 'Plank', description: '', notes: '', weight: 5, weightUnit: 'kg' as const, durationSeconds: 30,
  }
  const repeat = { type: 'repeat' as const, times: 2 }
  const clean = [rest, plank, { ...repeat, children: [rest, plank] }]
  const old = [{ ...rest, id: 'r', name: 'Rest' }, { ...plank, id: 'p' }]
  expect(removeOldFields([...old, { ...repeat, id: 'x', children: old } as typeof repeat & { children: typeof old }])).toEqual(clean)
  expect(removeOldFields(clean)).toEqual(clean)
})

it('gives a unit to the weights stored in kilograms, also in records and runs', () => {
  const old = { type: 'repts', name: 'Squat', weightKg: 36.3 }
  const converted = { type: 'repts', name: 'Squat', weight: 36.3, weightUnit: 'kg' }
  const blocks = [{ type: 'repeat', times: 2, children: [old] }] as unknown as RoutineBlock[]
  const expected = [{ type: 'repeat', times: 2, children: [converted] }]
  expect(addWeightUnits(blocks)).toEqual(expected)
  expect(addWeightUnits(addWeightUnits(blocks))).toEqual(expected)

  const workout = {
    results: [{ name: 'Squat', weightKg: 36.3 }],
    session: { steps: [{ event: { ...old } }, { event: { type: 'rest' } }] },
  }
  addWorkoutWeightUnits(workout as unknown as Workout)
  expect(workout.results[0]).toEqual({ name: 'Squat', weight: 36.3, weightUnit: 'kg' })
  expect(workout.session.steps.map((step) => step.event)).toEqual([converted, { type: 'rest' }])
})
