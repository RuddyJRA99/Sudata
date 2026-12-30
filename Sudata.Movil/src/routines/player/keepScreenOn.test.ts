import { describe, expect, it } from 'vitest'
import type { RoutineBlock } from '../routine.ts'
import { skipStep, startWorkout, togglePause } from './engine.ts'
import { shouldKeepScreenOn } from './keepScreenOn.ts'

const details = { description: '', weight: 0, weightUnit: 'kg' as const, notes: '' }
const blocks: RoutineBlock[] = [
  { type: 'repts', name: 'Squat', minAmount: 10, maxAmount: 10, ...details },
  { type: 'rest', durationSeconds: 60, notes: '' },
  { type: 'countdown', name: 'Plank', durationSeconds: 30, ...details },
]

const repts = startWorkout({ id: 'routine', blocks }, 0)
const rest = skipStep(repts, 0)
const countdown = skipStep(rest, 0)
const finished = skipStep(countdown, 0)

describe.each([
  ['never', [false, false, false, false, false]],
  ['timed', [true, false, true, true, false]],
  ['always', [true, true, true, true, false]],
] as const)('%s', (mode, expected) => {
  it('decides for the count-in, each event and the finished routine', () => {
    const moments = [null, repts, rest, countdown, finished]
    expect(moments.map((workout) => shouldKeepScreenOn(mode, workout))).toEqual(expected)
  })
})

it('keeps the screen on while a timer is paused', () => {
  expect(shouldKeepScreenOn('timed', togglePause(rest, 0))).toBe(true)
})
