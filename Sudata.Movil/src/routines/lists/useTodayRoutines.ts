import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { listActiveRoutines } from '../../db/routines.ts'
import type { Routine } from '../routine.ts'
import { getOccurrenceOn } from '../schedule.ts'

/** The current day, updated when coming back to the app: it can stay open for days. */
function useToday(): string {
  const [today, setToday] = useState(() => new Date().toDateString())

  useEffect(() => {
    const update = () => setToday(new Date().toDateString())
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  return today
}

/** Routines scheduled for today, without the archived ones; undefined while loading. */
export function useTodayRoutines(): Routine[] | undefined {
  const today = useToday()
  // Re-runs on its own when the data changes, and when the day does.
  return useLiveQuery(async () => {
    const active = await listActiveRoutines()
    return active.filter(({ recurrence }) => getOccurrenceOn(recurrence, new Date(today)))
  }, [today])
}
