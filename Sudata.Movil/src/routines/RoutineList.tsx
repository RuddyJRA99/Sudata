import AddIcon from '@mui/icons-material/Add'
import Box from '@mui/material/Box'
import Fab from '@mui/material/Fab'
import { useId, useState } from 'react'
import { useLanguage } from '../languages/language.ts'
import { ActiveRoutineList } from './lists/ActiveRoutineList.tsx'
import { ArchivedRoutineList } from './lists/ArchivedRoutineList.tsx'
import { TodayRoutineList } from './lists/TodayRoutineList.tsx'
import type { RoutineActions } from './lists/RoutineCards.tsx'
import { useTodayRoutines } from './lists/useTodayRoutines.ts'
import { ARCHIVE_LIST, DEFAULT_LIST, TODAY_LIST } from './routine.ts'
import { RoutineListTabs, type RoutineListId } from './RoutineListTabs.tsx'

interface Props extends RoutineActions {
  onCreate: () => void
}

/** The main screen: the routines, split in lists. */
export function RoutineList({ onCreate, ...actions }: Props) {
  const { t } = useLanguage()
  const todayRoutines = useTodayRoutines()
  // null until the user chooses one.
  const [chosen, setChosen] = useState<RoutineListId | null>(null)
  // Opens on those of today if there are any. None is shown until that is known,
  // so that the screen does not jump from one list to another.
  const list = chosen ?? (todayRoutines && (todayRoutines.length > 0 ? TODAY_LIST : DEFAULT_LIST))
  const panelId = useId()

  return (
    // The bottom space keeps the floating button from covering the last card.
    <Box sx={{ pb: 10 }}>
      <RoutineListTabs value={list ?? false} onChange={setChosen} panelId={panelId} />

      <Box id={panelId} role="tabpanel" aria-labelledby={`${panelId}-${list}`}>
        {list === TODAY_LIST && <TodayRoutineList {...actions} routines={todayRoutines} />}
        {list === DEFAULT_LIST && <ActiveRoutineList {...actions} />}
        {list === ARCHIVE_LIST && <ArchivedRoutineList {...actions} />}
      </Box>

      <Fab
        variant="extended"
        onClick={onCreate}
        sx={{
          position: 'fixed',
          right: 'calc(env(safe-area-inset-right) + 16px)',
          bottom: 'calc(env(safe-area-inset-bottom) + 16px)',
        }}
      >
        <AddIcon />
        {t('routines.create')}
      </Fab>
    </Box>
  )
}
