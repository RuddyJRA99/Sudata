import { useLanguage } from '../../languages/language.ts'
import type { Routine } from '../routine.ts'
import { RoutineCards, type RoutineActions } from './RoutineCards.tsx'

interface Props extends RoutineActions {
  /** From useTodayRoutines: the main screen also needs them to choose its list. */
  routines: Routine[] | undefined
}

/** Routines scheduled for today. */
export function TodayRoutineList(props: Props) {
  const { t } = useLanguage()

  return <RoutineCards {...props} emptyText={t('routines.emptyToday')} showsToday />
}
