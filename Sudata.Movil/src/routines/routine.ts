import type { Schedule } from './schedule.ts'

export const WEIGHT_UNITS = ['kg', 'lb'] as const
export type WeightUnit = (typeof WEIGHT_UNITS)[number]

interface EventDetails {
  notes: string
}

/** What an event the user performs has, unlike a rest. */
interface ExerciseDetails extends EventDetails {
  name: string
  description: string
  /** Weight to lift or hold, in weightUnit; 0 if none. */
  weight: number
  weightUnit: WeightUnit
  /** Exercise of the list in exercises/ that it performs; absent if it is none of them. */
  exerciseSlug?: string
}

/** Ends by itself when its time runs out. */
export interface CountdownEvent extends ExerciseDetails {
  type: 'countdown'
  durationSeconds: number
}

/** A countdown that represents a pause between exercises. */
export interface RestEvent extends EventDetails {
  type: 'rest'
  durationSeconds: number
}

/**
 * Has no time limit: the user does between minAmount and maxAmount repetitions.
 * Both are equal when the amount is exact.
 */
export interface ReptsEvent extends ExerciseDetails {
  type: 'repts'
  minAmount: number
  maxAmount: number
}

export type RoutineEvent = CountdownEvent | RestEvent | ReptsEvent

export interface RepeatBlock {
  type: 'repeat'
  times: number
  children: RoutineBlock[]
}

export type RoutineBlock = RoutineEvent | RepeatBlock

/** Keeps the list of sets of a workout at a manageable size. */
export const MAX_TIMES = 99

export const MIN_INTENSITY = 1
export const MAX_INTENSITY = 10

export const INTENSITY_LEVELS = ['low', 'medium', 'high'] as const
export type IntensityLevel = (typeof INTENSITY_LEVELS)[number]

/** Only for display: what is stored is the number. */
export function getIntensityLevel(intensity: number): IntensityLevel {
  if (intensity <= 3) return 'low'
  return intensity <= 6 ? 'medium' : 'high'
}

/** List where every routine starts. */
export const DEFAULT_LIST = 'all'
/** Not stored in any routine: it shows those scheduled for today. */
export const TODAY_LIST = 'today'
/** Its routines are left out of the other lists. */
export const ARCHIVE_LIST = 'archive'

export interface Routine {
  /** UUID generated on the device: avoids collisions if data is later synced with a server. */
  id: string
  name: string
  description: string
  /** Perceived effort, from MIN_INTENSITY to MAX_INTENSITY. */
  intensity: number
  /** iCalendar text (DTSTART + RRULE). Read and write it with schedule.ts. */
  recurrence: string
  blocks: RoutineBlock[]
  createdAt: Date
  updatedAt: Date
  listName: string
}

/** What the user edits; the schedule is stored as `recurrence`. */
export interface RoutineDraft {
  name: string
  description: string
  intensity: number
  schedule: Schedule
  blocks: RoutineBlock[]
  listName: string
}
