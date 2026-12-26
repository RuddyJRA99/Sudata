import type { Routine, RoutineBlock } from '../routine.ts'
import type { Lap, Session, SetResult, Step, Timer, Workout } from '../workout.ts'

// Runs a routine. Every function returns a new workout and receives the current
// time (epoch ms), so timers stay exact even if the phone sleeps.

/** Every event to perform, in order. */
export function listSteps(blocks: RoutineBlock[]): Step[] {
  const steps: Step[] = []
  let sets = 0

  function visit(block: RoutineBlock, lap?: Lap) {
    if (block.type === 'repeat') {
      for (let current = 1; current <= block.times; current++) {
        block.children.forEach((child) => visit(child, { current, total: block.times }))
      }
    } else {
      steps.push({ event: block, lap, setIndex: block.type === 'repts' ? sets++ : undefined })
    }
  }

  blocks.forEach((block) => visit(block))
  return steps
}

function listSets(steps: Step[]): SetResult[] {
  const counts = new Map<string, number>()
  return steps.flatMap(({ event }) => {
    if (event.type !== 'repts') return []
    const { name, exerciseSlug, minAmount, maxAmount, weight, weightUnit } = event
    // Events of one exercise are numbered together, however each one is named.
    const key = exerciseSlug ?? name
    const setNumber = (counts.get(key) ?? 0) + 1
    counts.set(key, setNumber)
    return [{ name, ...(exerciseSlug && { exerciseSlug }), minAmount, maxAmount, weight, weightUnit, setNumber, achieved: null }]
  })
}

function createTimer({ event }: Step, now: number): Timer | null {
  return event.type === 'repts' ? null : { endsAt: now + event.durationSeconds * 1000 }
}

export function startWorkout(
  { id: routineId, blocks }: Pick<Routine, 'id' | 'blocks'>,
  now: number,
): Workout {
  const steps = listSteps(blocks)
  const workout = {
    id: crypto.randomUUID(),
    routineId,
    startedAt: new Date(now),
    results: listSets(steps),
  }
  // Without events there is nothing to run: a session would leave the user stuck.
  if (steps.length === 0) return { ...workout, finishedAt: new Date(now) }
  return { ...workout, session: { steps, stepIndex: 0, timer: createTimer(steps[0], now) } }
}

/** Time left of the current countdown or rest; 0 in events without time limit. */
export function getRemainingMs({ steps, stepIndex, timer }: Session, now: number): number {
  const { event } = steps[stepIndex]
  if (!timer || event.type === 'repts') return 0
  if ('remainingMs' in timer) return timer.remainingMs
  // Never more than the duration, even if "now" was read before the timer started.
  return Math.min(Math.max(timer.endsAt - now, 0), event.durationSeconds * 1000)
}

/** Moves to the next event without recording anything; finishes after the last one. */
export function skipStep(workout: Workout, now: number): Workout {
  const { session, ...record } = workout
  if (!session) return workout
  const stepIndex = session.stepIndex + 1
  if (stepIndex === session.steps.length) return { ...record, finishedAt: new Date(now) }
  const timer = createTimer(session.steps[stepIndex], now)
  return { ...record, session: { ...session, stepIndex, timer } }
}

/** Like skipStep, but first records the repetitions done in a repts event. */
export function completeStep(workout: Workout, now: number, achieved?: number): Workout {
  const setIndex = workout.session?.steps[workout.session.stepIndex].setIndex
  if (setIndex === undefined || achieved === undefined) return skipStep(workout, now)
  const results = workout.results.map((set, i) => (i === setIndex ? { ...set, achieved } : set))
  return skipStep({ ...workout, results }, now)
}

export function togglePause(workout: Workout, now: number): Workout {
  const { session } = workout
  if (!session?.timer) return workout
  const timer =
    'endsAt' in session.timer
      ? { remainingMs: getRemainingMs(session, now) }
      : { endsAt: now + session.timer.remainingMs }
  return { ...workout, session: { ...session, timer } }
}

/** Leaves the routine keeping the point reached, with its countdown stopped. */
export function leaveWorkout(workout: Workout, now: number): Workout {
  const isTiming = workout.session?.timer && 'endsAt' in workout.session.timer
  const { session, ...record } = isTiming ? togglePause(workout, now) : workout
  return session ? { ...record, session: { ...session, leftAt: now } } : workout
}

/** Continues a routine that was left, where it was. */
export function resumeWorkout(workout: Workout, now: number): Workout {
  if (workout.session?.leftAt === undefined) return workout
  const { leftAt, ...session } = workout.session
  const awayMs = (workout.awayMs ?? 0) + now - leftAt
  const resumed = { ...workout, awayMs, session }
  return session.timer && 'remainingMs' in session.timer ? togglePause(resumed, now) : resumed
}

/** Closes a routine that will not be resumed; null if there is nothing worth keeping. */
export function abandonWorkout(workout: Workout, now: number): Workout | null {
  const { session, ...record } = workout
  if (!session) return workout
  if (session.stepIndex === 0) return null
  return { ...record, finishedAt: new Date(session.leftAt ?? now), isIncomplete: true }
}
