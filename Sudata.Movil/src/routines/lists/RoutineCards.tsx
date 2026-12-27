import EventIcon from '@mui/icons-material/EventOutlined'
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import UnarchiveIcon from '@mui/icons-material/UnarchiveOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { useLanguage } from '../../languages/language.ts'
import { ARCHIVE_LIST, type Routine } from '../routine.ts'
import { getNextOccurrence, getOccurrenceOn } from '../schedule.ts'
import { RoutineMenu } from './RoutineMenu.tsx'

/** What can be done with a routine of any list. */
export interface RoutineActions {
  onStart: (id: string) => void
  onHistory: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
  onArchive: (id: string) => void
  onUnarchive: (id: string) => void
}

interface Props extends RoutineActions {
  /** undefined while loading. */
  routines: Routine[] | undefined
  /** Shown when the list has no routines. */
  emptyText: string
  /** For routines of today: says its time of today, also after it has passed. */
  showsToday?: boolean
}

/** The routines of a list, one card each. */
export function RoutineCards(props: Props) {
  const { routines, emptyText, showsToday, onStart, onHistory } = props
  const { onEdit, onDelete, onArchive, onUnarchive } = props
  const { language, t } = useLanguage()
  // Kept after closing, so the text does not vanish during the closing animation.
  const [toDelete, setToDelete] = useState<Routine | null>(null)
  const [isConfirming, setIsConfirming] = useState(false)
  
  function describeNext({ recurrence }: Routine): string {
    const today = showsToday ? getOccurrenceOn(recurrence, new Date()) : null
    if (today) {
      const time = new Intl.DateTimeFormat(language, { timeStyle: 'short' }).format(today)
      return t('routines.today', { time })
    }
    const next = getNextOccurrence(recurrence, new Date())
    if (!next) return t('routines.finished')
    const format = new Intl.DateTimeFormat(language, { dateStyle: 'full', timeStyle: 'short' })
    return t('routines.next', { date: format.format(next) })
  }

  function askToDelete(routine: Routine) {
    setToDelete(routine)
    setIsConfirming(true)
  }

  function handleDelete() {
    setIsConfirming(false)
    if (toDelete) onDelete(toDelete.id)
  }

  return (
    <>
      {routines?.length === 0 && (
        <Stack spacing={2} sx={{ py: 8, alignItems: 'center', color: 'text.secondary' }}>
          <FitnessCenterIcon sx={{ fontSize: 56 }} />
          <Typography sx={{ textAlign: 'center' }}>{emptyText}</Typography>
        </Stack>
      )}

      <Box
        component="ul"
        sx={{
          m: 0,
          p: 0,
          listStyle: 'none',
          display: 'grid',
          gap: 1.5,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
        }}
      >
        {
          routines?.map((routine) => {
            const isArchived = routine.listName === 'archive' 
            return (
              <Card
                key={routine.id}
                component="li"
                sx={{ display: 'flex', flexDirection: 'column', overflowWrap: 'anywhere' }}
              >
                <CardContent sx={{ flex: 1, pb: 1 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 1,
                      // The menu button is taller than the name: it must not push the text below.
                      '& > button': { my: -1.5, mr: -1.5 },
                    }}
                  >
                    <Typography
                      variant="h2"
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        fontSize: '1.125rem',
                        lineHeight: 1.5 / 1.125,
                        fontWeight: 600,
                      }}
                    >
                      {routine.name}
                    </Typography>
                    <RoutineMenu
                      name={routine.name}
                      onHistory={() => onHistory(routine.id)}
                      onEdit={!isArchived ? () => onEdit(routine.id) : undefined}
                      onArchive={
                        routine.listName === ARCHIVE_LIST ? undefined : () => onArchive(routine.id)
                      }
                      onDelete={() => askToDelete(routine)}
                    />
                  </Box>
                  {routine.description && (
                    <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
                      {routine.description}
                    </Typography>
                  )}
                  <Chip
                    size="small"
                    variant="outlined"
                    label={t('routines.intensity', { value: routine.intensity })}
                    sx={{ mt: 1.5 }}
                  />
                  {
                    !isArchived && <Stack
                      direction="row"
                      spacing={1}
                      sx={{ mt: 1.5, alignItems: 'center', color: 'text.secondary' }}
                    >
                      <EventIcon fontSize="small" />
                      <Typography variant="body2">{describeNext(routine)}</Typography>
                    </Stack>
                  }
                </CardContent>
                <CardActions sx={{ px: 2, pb: 2 }}>
                  {isArchived ? (
                    <Button
                      variant="tonal"
                      startIcon={<UnarchiveIcon />}
                      aria-label={t('routines.unarchiveRoutine', { name: routine.name })}
                      onClick={() => onUnarchive(routine.id)}
                      sx={{ flex: 1, px: 2 }}
                    >
                      {t('routines.unarchive')}
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      startIcon={<PlayArrowIcon />}
                      aria-label={t('routines.startRoutine', { name: routine.name })}
                      onClick={() => onStart(routine.id)}
                      sx={{ flex: 1, px: 2 }}
                    >
                      {t('routines.start')}
                    </Button>
                  )}
                </CardActions>
              </Card>
            )
          })
        }
      </Box>

      <ConfirmDialog
        open={isConfirming}
        title={t('routines.deleteTitle')}
        message={t('routines.confirmDelete', { name: toDelete?.name ?? '' })}
        confirmLabel={t('routines.delete')}
        onConfirm={handleDelete}
        onClose={() => setIsConfirming(false)}
      />
    </>
  )
}
