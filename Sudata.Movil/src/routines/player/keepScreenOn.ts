import type { Settings } from '../../settings/definitions.ts'
import type { Workout } from '../workout.ts'

/** Whether the player keeps the screen on; a null workout is the count-in. */
export function shouldKeepScreenOn(
  mode: Settings['keepScreenOn'],
  workout: Workout | null,
): boolean {
  if (mode === 'never') return false
  if (!workout) return true
  const { session } = workout
  // Finished.
  if (!session) return false
  return mode === 'always' || session.steps[session.stepIndex].event.type !== 'repts'
}
