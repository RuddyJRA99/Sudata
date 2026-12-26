import type { RoutineEvent, WeightUnit } from './routine.ts'

/** One set of a repts event: what was planned and what the user really did. */
export interface SetResult {
  // Copied from the routine, so that editing it later does not alter the record.
  name: string
  /** Absent if the event had no exercise, and in older records. */
  exerciseSlug?: string
  minAmount: number
  maxAmount: number
  weight: number
  weightUnit: WeightUnit
  /** Which set of this exercise (or of the events with this name) it is, from 1. */
  setNumber: number
  /** Real repetitions; null if the set was skipped or never written. */
  achieved: number | null
}

/** Lap of a repeat block. */
export interface Lap {
  current: number
  total: number
}

/** One event to perform, with the repeats already unrolled. */
export interface Step {
  event: RoutineEvent
  /** Lap of the closest repeat around the event. */
  lap?: Lap
  /** Position of its set in the results; only repts events have one. */
  setIndex?: number
}

/** Timer of a countdown or rest: running until endsAt, or paused with time left. */
export type Timer = { endsAt: number } | { remainingMs: number }

/** Where a routine being performed is. */
export interface Session {
  /** Copied when starting, so the routine does not change under the user's feet. */
  steps: Step[]
  stepIndex: number
  /** null in events without time limit. */
  timer: Timer | null
  /** When the user left the routine (epoch ms); absent while it is on screen. */
  leftAt?: number
}

/** Record of one time the routine was performed. */
export interface Workout {
  id: string
  routineId: string
  startedAt: Date
  results: SetResult[]
  /** Absent while it runs, and in records written before routines could run. */
  finishedAt?: Date
  /** Present until the routine ends, also while the user is out of it. */
  session?: Session
  /** Time spent out of the routine, which is not part of its duration. */
  awayMs?: number
  /** It was abandoned to start the routine again. */
  isIncomplete?: boolean
}

export function isValidAchieved(achieved: number | null): boolean {
  return achieved === null || (Number.isInteger(achieved) && achieved >= 0)
}

/** Time spent in the routine, from start to end; null if it was not measured. */
export function getDurationMs({ startedAt, finishedAt, awayMs = 0 }: Workout): number | null {
  return finishedAt ? finishedAt.getTime() - startedAt.getTime() - awayMs : null
}

/** 75 is "1:15" and 3675 is "1:01:15". */
export function formatDuration(totalSeconds: number): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor(totalSeconds / 60) % 60
  const seconds = pad(totalSeconds % 60)
  return hours > 0 ? `${hours}:${pad(minutes)}:${seconds}` : `${minutes}:${seconds}`
}
