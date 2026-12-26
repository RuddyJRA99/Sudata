import { TranslatableError } from '../languages/TranslatableError.ts'
import { ARCHIVE_LIST, type Routine, type RoutineDraft } from '../routines/routine.ts'
import { toRecurrence } from '../routines/schedule.ts'
import { validateRoutine } from '../routines/validateRoutine.ts'
import { db } from './db.ts'

function toStoredFields(draft: RoutineDraft): Omit<Routine, 'id' | 'createdAt' | 'updatedAt'> {
  const [firstIssue] = validateRoutine(draft)
  if (firstIssue) throw new TranslatableError(firstIssue.key)
  return {
    name: draft.name.trim(),
    description: draft.description.trim(),
    intensity: draft.intensity,
    recurrence: toRecurrence(draft.schedule),
    blocks: draft.blocks,
    listName: draft.listName
  }
}

/** All but the archived ones, most recently edited first. */
export function listActiveRoutines(): Promise<Routine[]> {
  return db.routines
    .orderBy('updatedAt')
    .reverse()
    .filter((routine) => routine.listName !== ARCHIVE_LIST)
    .toArray()
}

/** Those of one list, most recently edited first. */
export function listRoutinesByListName(listName: string): Promise<Routine[]> {
  return db.routines
    .orderBy('updatedAt')
    .reverse()
    .filter((routine) => routine.listName === listName)
    .toArray()
}

export async function getRoutine(id: string): Promise<Routine> {
  const routine = await db.routines.get(id)
  if (!routine) throw new TranslatableError('error.routineNotFound')
  return routine
}

export async function createRoutine(draft: RoutineDraft): Promise<string> {
  const now = new Date()
  const id = crypto.randomUUID()
  await db.routines.add({ id, ...toStoredFields(draft), createdAt: now, updatedAt: now })
  return id
}

export async function moveRoutine(id: string, listName: string): Promise<void> {
  const routine = await getRoutine(id)
  const changes = { ...routine, updatedAt: new Date(), listName }
  // A function because Dexie's types cannot describe changes to nested blocks.
  const matched = await db.routines
    .where('id')
    .equals(id)
    .modify((routine) => void Object.assign(routine, changes))
  if (matched === 0) throw new TranslatableError('error.routineNotFound')
}

export async function updateRoutine(id: string, draft: RoutineDraft): Promise<void> {
  const changes = { ...toStoredFields(draft), updatedAt: new Date() }
  // A function because Dexie's types cannot describe changes to nested blocks.
  const matched = await db.routines
    .where('id')
    .equals(id)
    .modify((routine) => void Object.assign(routine, changes))
  if (matched === 0) throw new TranslatableError('error.routineNotFound')
}

/** Also deletes its workout records. */
export async function deleteRoutine(id: string): Promise<void> {
  await db.transaction('rw', db.routines, db.workouts, async () => {
    await db.workouts.where('routineId').equals(id).delete()
    await db.routines.delete(id)
  })
}
