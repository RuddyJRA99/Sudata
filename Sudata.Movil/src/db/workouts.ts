import { TranslatableError } from '../languages/TranslatableError.ts'
import { abandonWorkout } from '../routines/player/engine.ts'
import { isValidAchieved, type Workout } from '../routines/workout.ts'
import { db } from './db.ts'

function checkAchieved(achieved: number | null) {
  if (!isValidAchieved(achieved)) throw new TranslatableError('error.achievedInvalid')
}

/** Finished records, newest first. */
export async function listWorkouts(routineId: string): Promise<Workout[]> {
  const workouts = await db.workouts.where('routineId').equals(routineId).sortBy('startedAt')
  return workouts.filter((workout) => !workout.session).reverse()
}

/** The routine that was on screen when the app closed, if any. */
export function getActiveWorkout(): Promise<Workout | undefined> {
  return db.workouts
    .filter(({ session }) => session !== undefined && session.leftAt === undefined)
    .first()
}

/** The unfinished run of a routine, if any. */
export function getPendingWorkout(routineId: string): Promise<Workout | undefined> {
  return db.workouts
    .where('routineId')
    .equals(routineId)
    .filter(({ session }) => session !== undefined)
    .first()
}

/** Closes an unfinished run that will not be resumed. */
export async function discardWorkout(workout: Workout): Promise<void> {
  const record = abandonWorkout(workout, Date.now())
  if (record) await db.workouts.put(record)
  else await db.workouts.delete(workout.id)
}

/** Creates the record or replaces it if it already exists. */
export async function saveWorkout(workout: Workout): Promise<void> {
  workout.results.forEach(({ achieved }) => checkAchieved(achieved))
  await db.workouts.put(workout)
}

/** Corrects the repetitions of one set of a record. */
export async function updateAchieved(
  id: string,
  setIndex: number,
  achieved: number | null,
): Promise<void> {
  checkAchieved(achieved)
  await db.workouts
    .where('id')
    .equals(id)
    .modify((workout) => void (workout.results[setIndex].achieved = achieved))
}

export async function deleteWorkout(id: string): Promise<void> {
  await db.workouts.delete(id)
}
