import { describe, expect, it } from 'vitest'
import type { ReptsEvent, RestEvent, RoutineBlock, RoutineDraft } from './routine.ts'
import type { Schedule } from './schedule.ts'
import { validateRoutine } from './validateRoutine.ts'

const squats: ReptsEvent = {
  type: 'repts',
  name: 'Squats',
  description: '',
  notes: '',
  minAmount: 10,
  maxAmount: 15,
  weight: 20, weightUnit: 'kg',
}
const rest: RestEvent = {
  type: 'rest',
  notes: '',
  durationSeconds: 60,
}
const schedule: Schedule = {
  frequency: 'weekly',
  interval: 1,
  weekdays: ['MO'],
  startDate: '2026-12-23', // Wednesday
  time: '07:00',
  endDate: null,
}
const valid: RoutineDraft = { name: 'Legs', description: '', intensity: 7, schedule, blocks: [squats], listName: 'all' }

const repeat = (children: RoutineBlock[], times = 3): RoutineBlock => ({
  type: 'repeat',
  times,
  children,
})
describe('validateRoutine', () => {
  it.each<[string, Partial<RoutineDraft>]>([
    ['a simple routine', {}],
    ['nested repeats', { blocks: [repeat([squats, rest, repeat([squats])])] }],
    ['an exact amount without weight', { blocks: [{ ...squats, maxAmount: 10, weight: 0, weightUnit: 'kg' }] }],
    ['a daily schedule without weekdays', { schedule: { ...schedule, frequency: 'daily', weekdays: [] } }],
    ['an end date with one occurrence', { schedule: { ...schedule, endDate: '2026-12-28' } }],
  ])('accepts %s', (_, changes) => {
    expect(validateRoutine({ ...valid, ...changes })).toEqual([])
  })

  it.each<[string, Partial<RoutineDraft>]>([
    ['error.routineNameRequired', { name: '  ' }],
    ['error.intensityInvalid', { intensity: 0 }],
    ['error.intensityInvalid', { intensity: 11 }],
    ['error.intensityInvalid', { intensity: 5.5 }],
    ['error.routineEmpty', { blocks: [] }],
    ['error.weekdayRequired', { schedule: { ...schedule, weekdays: [] } }],
    ['error.intervalInvalid', { schedule: { ...schedule, interval: NaN } }],
    ['error.timeInvalid', { schedule: { ...schedule, time: '' } }],
    ['error.startDateInvalid', { schedule: { ...schedule, startDate: '2026-02-30' } }],
    ['error.endDateInvalid', { schedule: { ...schedule, endDate: '2026-12-27' } }],
  ])('reports %s on the routine', (key, changes) => {
    expect(validateRoutine({ ...valid, ...changes })).toMatchObject([{ key }])
  })

  it.each<[string, string, RoutineBlock[]]>([
    ['error.eventNameRequired', 'blocks[0].name', [{ ...squats, name: ' ' }]],
    ['error.amountInvalid', 'blocks[0].minAmount', [{ ...squats, minAmount: 0 }]],
    ['error.amountInvalid', 'blocks[0].maxAmount', [{ ...squats, maxAmount: 9 }]],
    ['error.weightInvalid', 'blocks[1].weight', [squats, { ...squats, weight: -1, weightUnit: 'kg' }]],
    [
      'error.durationInvalid',
      'blocks[0].children[1].durationSeconds',
      [repeat([squats, { ...rest, durationSeconds: 0 }])],
    ],
    ['error.timesInvalid', 'blocks[0].times', [repeat([squats], 0)]],
    ['error.timesInvalid', 'blocks[0].times', [repeat([squats], 100)]],
    ['error.repeatEmpty', 'blocks[0].children', [repeat([])]],
  ])('reports %s on %s', (key, path, blocks) => {
    expect(validateRoutine({ ...valid, blocks })).toEqual([{ path, key }])
  })
})
