import { useLiveQuery } from 'dexie-react-hooks'
import { listActiveRoutines } from '../../db/routines.ts'
import { useLanguage } from '../../languages/language.ts'
import { RoutineCards, type RoutineActions } from './RoutineCards.tsx'

/** Every routine that is not archived. */
export function ActiveRoutineList(actions: RoutineActions) {
  const { t } = useLanguage()
  // Re-runs on its own when the data changes.
  const routines = useLiveQuery(listActiveRoutines)

  return <RoutineCards {...actions} routines={routines} emptyText={t('routines.empty')} />
}
