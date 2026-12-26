import { describe, expect, it } from 'vitest'
import {
  abandonWorkout,
  completeStep,
  getRemainingMs,
  leaveWorkout,
  listSteps,
  resumeWorkout,
  skipStep,
  startWorkout,
  togglePause,
} from './engine.ts'
import type { ReptsEvent, RoutineBlock } from '../routine.ts'
import { formatDuration, getDurationMs } from '../workout.ts'

const repts = (name: string): ReptsEvent => ({
  type: 'repts', name, description: '', notes: '', minAmount: 10, maxAmount: 15, weight: 20, weightUnit: 'kg',
})
const rest: RoutineBlock = { type: 'rest', notes: '', durationSeconds: 60 }
const plank: RoutineBlock = {
  type: 'countdown', name: 'plank', description: '', notes: '', weight: 0, weightUnit: 'kg', durationSeconds: 30,
}
const blocks: RoutineBlock[] = [
  repts('warmup'),
  {
    type: 'repeat', times: 2, children: [
      repts('squat'),
      rest,
      { type: 'repeat', times: 2, children: [repts('lunge')] },
    ],
  },
]
const start = 1_000_000
const run = (routineBlocks: RoutineBlock[]) =>
  startWorkout({ id: 'r', blocks: routineBlocks }, start)

describe('listSteps', () => {
  it('unrolls the repeats with the lap of the closest one', () => {
    const steps = listSteps(blocks).map(({ event, lap, setIndex }) => [
      event.type === 'rest' ? 'rest' : event.name,
      lap && `${lap.current}/${lap.total}`,
      setIndex,
    ])
    expect(steps).toEqual([
      ['warmup', undefined, 0],
      ['squat', '1/2', 1],
      ['rest', '1/2', undefined],
      ['lunge', '1/2', 2],
      ['lunge', '2/2', 3],
      ['squat', '2/2', 4],
      ['rest', '2/2', undefined],
      ['lunge', '1/2', 5],
      ['lunge', '2/2', 6],
    ])
  })
})

describe('running a routine', () => {
  it('prepares one numbered result for every set', () => {
    const { results, session } = run(blocks)
    expect(results.map(({ name, setNumber }) => `${name} ${setNumber}`)).toEqual([
      'warmup 1', 'squat 1', 'lunge 1', 'lunge 2', 'squat 2', 'lunge 3', 'lunge 4',
    ])
    expect(results[0]).toEqual({
      name: 'warmup', minAmount: 10, maxAmount: 15, weight: 20, weightUnit: 'kg', setNumber: 1, achieved: null,
    })
    expect(session).toMatchObject({ stepIndex: 0, timer: null })
  })

  it('records the sets done, leaves the skipped ones empty and measures the time', () => {
    let workout = run([repts('a'), rest, repts('b')])
    workout = completeStep(workout, start + 1000, 12)
    expect(workout.session).toMatchObject({ stepIndex: 1, timer: { endsAt: start + 61_000 } })
    workout = completeStep(workout, start + 61_000)
    workout = skipStep(workout, start + 90_000)
    expect(workout.session).toBeUndefined()
    expect(workout.results.map((set) => set.achieved)).toEqual([12, null])
    expect(getDurationMs(workout)).toBe(90_000)
    // Nothing happens after the end.
    expect(skipStep(workout, start + 100_000)).toBe(workout)
  })

  it('counts down, pauses and resumes', () => {
    let workout = run([plank])
    const remaining = (now: number) => getRemainingMs(workout.session!, now)
    expect(remaining(start - 500)).toBe(30_000)
    expect(remaining(start + 10_000)).toBe(20_000)
    workout = togglePause(workout, start + 10_000)
    expect(remaining(start + 500_000)).toBe(20_000)
    workout = togglePause(workout, start + 500_000)
    expect(remaining(start + 505_000)).toBe(15_000)
    expect(remaining(start + 900_000)).toBe(0)
  })

  it('keeps the point where it was left and does not count the time away', () => {
    let workout = completeStep(run([repts('a'), plank]), start + 5000, 11)
    workout = leaveWorkout(workout, start + 15_000)
    expect(workout.session).toMatchObject({ stepIndex: 1, leftAt: start + 15_000 })
    expect(getRemainingMs(workout.session!, start + 999_000)).toBe(20_000)

    workout = resumeWorkout(workout, start + 1_015_000)
    expect(workout.session).not.toHaveProperty('leftAt')
    expect(getRemainingMs(workout.session!, start + 1_020_000)).toBe(15_000)
    workout = completeStep(workout, start + 1_035_000)
    expect(getDurationMs(workout)).toBe(35_000)
    expect(workout.results[0].achieved).toBe(11)
  })

  it('leaves a countdown that was already paused as it was', () => {
    const paused = togglePause(run([plank]), start + 10_000)
    const left = leaveWorkout(paused, start + 50_000)
    expect(getRemainingMs(left.session!, start + 60_000)).toBe(20_000)
  })

  it('keeps an abandoned routine as incomplete only if something was done', () => {
    const untouched = leaveWorkout(run([repts('a'), rest]), start + 5000)
    expect(abandonWorkout(untouched, start + 9000)).toBeNull()

    const started = leaveWorkout(completeStep(run([repts('a'), rest]), start + 5000, 10), start + 8000)
    const record = abandonWorkout(started, start + 900_000)!
    expect(record.session).toBeUndefined()
    expect(record.isIncomplete).toBe(true)
    expect(getDurationMs(record)).toBe(8000)
  })

  it('finishes at once without events, instead of leaving the user stuck', () => {
    const workout = run([])
    expect(workout.session).toBeUndefined()
    expect(getDurationMs(workout)).toBe(0)
  })
})

it.each([[0, '0:00'], [75, '1:15'], [600, '10:00'], [3675, '1:01:15']])(
  'writes %i seconds as %s',
  (seconds, text) => expect(formatDuration(seconds)).toBe(text),
)

describe('sets of an exercise', () => {
  it('are numbered together, however the events are named', () => {
    const event = { type: 'repts', description: '', notes: '', weight: 0, weightUnit: 'kg', minAmount: 8, maxAmount: 8 } as const
    const blocks = [
      { ...event, name: 'One', exerciseSlug: 'arnold-press' },
      { ...event, name: 'Two', exerciseSlug: 'arnold-press' },
    ]
    const { results } = startWorkout({ id: 'routine', blocks }, 0)
    expect(results.map((set) => [set.exerciseSlug, set.setNumber])).toEqual([
      ['arnold-press', 1],
      ['arnold-press', 2],
    ])
  })
})

