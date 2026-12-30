import Dexie, { type EntityTable } from 'dexie'
import { DEFAULT_LIST, type Routine } from '../routines/routine.ts'
import type { Workout } from '../routines/workout.ts'
import {
  addWeightUnits,
  addWorkoutWeightUnits,
  migrateBlocks,
  removeOldFields,
  type OldBlock,
} from './migrateBlocks.ts'
import type { StoredSetting } from './settings.ts'

export const db = new Dexie('sudata') as Dexie & {
  routines: EntityTable<Routine, 'id'>
  workouts: EntityTable<Workout, 'id'>
  settings: EntityTable<StoredSetting, 'name'>
}

// Only the primary key and the indexed fields are declared, not every column.
// Once the app is released, do NOT modify an existing version: add a new
// db.version(n).stores({...}).upgrade(...) to migrate the users' data.
db.version(1).stores({
  items: 'id, createdAt',
})
// Replaces the example table with the routines.
db.version(2).stores({
  items: null,
  routines: 'id, updatedAt',
})
// Removes the conditions, adds weights and repetition ranges, and stores workouts.
db.version(3)
  .stores({ workouts: 'id, routineId' })
  .upgrade((transaction) =>
    transaction
      .table('routines')
      .toCollection()
      .modify((routine: { blocks: unknown }) => {
        routine.blocks = migrateBlocks(routine.blocks as OldBlock[])
      }),
  )
// Kept because it was already published; version 5 does its work.
db.version(4).stores({})
// Removes the ids of the blocks and the name of the rests.
db.version(5)
  .stores({})
  .upgrade((transaction) =>
    transaction
      .table('routines')
      .toCollection()
      .modify((routine: Pick<Routine, 'blocks'>) => {
        routine.blocks = removeOldFields(routine.blocks)
      }),
  )
// Weights have a unit, kg or lb, instead of being always kilograms.
db.version(6)
  .stores({})
  .upgrade(async (transaction) => {
    await transaction
      .table('routines')
      .toCollection()
      .modify((routine: Pick<Routine, 'blocks'>) => {
        routine.blocks = addWeightUnits(routine.blocks)
      })
    await transaction.table('workouts').toCollection().modify(addWorkoutWeightUnits)
  })
// Routines belong to a list; the ones saved before go to the default one.
db.version(7)
  .stores({})
  .upgrade((transaction) =>
    transaction
      .table('routines')
      .toCollection()
      .modify((routine: Partial<Pick<Routine, 'listName'>>) => {
        routine.listName ??= DEFAULT_LIST
      }),
  )
// Adds the settings, one row each: a new setting needs no new version.
db.version(8).stores({ settings: 'name' })
