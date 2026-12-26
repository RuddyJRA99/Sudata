import { useLiveQuery } from 'dexie-react-hooks'
import { listRoutinesByListName } from '../../db/routines.ts'
import { useLanguage } from '../../languages/language.ts'
import { ARCHIVE_LIST } from '../routine.ts'
import { RoutineCards, type RoutineActions } from './RoutineCards.tsx'

/** Routines that were archived. */
export function ArchivedRoutineList(actions: RoutineActions) {
  const { t } = useLanguage()
  // Re-runs on its own when the data changes.
  const routines = useLiveQuery(() => listRoutinesByListName(ARCHIVE_LIST))

  return <RoutineCards {...actions} routines={routines} emptyText={t('routines.emptyArchived')} />
}
