import AddIcon from '@mui/icons-material/Add'
import DataObjectIcon from '@mui/icons-material/DataObject'
import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import EditIcon from '@mui/icons-material/EditOutlined'
import EventIcon from '@mui/icons-material/EventOutlined'
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter'
import HistoryIcon from '@mui/icons-material/History'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Fab from '@mui/material/Fab'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { listRoutines } from '../db/routines.ts'
import { useLanguage } from '../languages/language.ts'
import type { Routine } from './routine.ts'
import { getNextOccurrence } from './schedule.ts'

interface Props {
  onCreate: () => void
  onCreateFromJson: () => void
  onStart: (id: string) => void
  onHistory: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}

export function RoutineList({
  onCreate,
  onCreateFromJson,
  onStart,
  onHistory,
  onEdit,
  onDelete,
}: Props) {
  const { language, t } = useLanguage()
  // Re-runs on its own when the data changes; undefined while loading.
  const routines = useLiveQuery(listRoutines)
  // Kept after closing, so the text does not vanish during the closing animation.
  const [toDelete, setToDelete] = useState<Routine | null>(null)
  const [isConfirming, setIsConfirming] = useState(false)

  function describeNext({ recurrence }: Routine): string {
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
    // The bottom space keeps the floating button from covering the last card.
    <Box sx={{ pb: 10 }}>
      <Button variant="outlined" startIcon={<DataObjectIcon />} onClick={onCreateFromJson}>
        {t('routines.createFromJson')}
      </Button>

      {routines?.length === 0 && (
        <Stack spacing={2} sx={{ py: 8, alignItems: 'center', color: 'text.secondary' }}>
          <FitnessCenterIcon sx={{ fontSize: 56 }} />
          <Typography>{t('routines.empty')}</Typography>
        </Stack>
      )}

      <Box
        component="ul"
        sx={{
          m: 0,
          mt: 2,
          p: 0,
          listStyle: 'none',
          display: 'grid',
          gap: 1.5,
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
        }}
      >
        {routines?.map((routine) => (
          <Card
            key={routine.id}
            component="li"
            sx={{ display: 'flex', flexDirection: 'column', overflowWrap: 'anywhere' }}
          >
            <CardContent sx={{ flex: 1, pb: 1 }}>
              <Typography variant="h2">{routine.name}</Typography>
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
              <Stack
                direction="row"
                spacing={1}
                sx={{ mt: 1.5, alignItems: 'center', color: 'text.secondary' }}
              >
                <EventIcon fontSize="small" />
                <Typography variant="body2">{describeNext(routine)}</Typography>
              </Stack>
            </CardContent>
            <CardActions sx={{ px: 2, pb: 2 }}>
              <Button
                variant="contained"
                startIcon={<PlayArrowIcon />}
                aria-label={t('routines.startRoutine', { name: routine.name })}
                onClick={() => onStart(routine.id)}
                sx={{ flex: 1, px: 2 }}
              >
                {t('routines.start')}
              </Button>
              <IconButton
                aria-label={t('routines.historyRoutine', { name: routine.name })}
                onClick={() => onHistory(routine.id)}
              >
                <HistoryIcon />
              </IconButton>
              <IconButton
                aria-label={t('routines.editRoutine', { name: routine.name })}
                onClick={() => onEdit(routine.id)}
              >
                <EditIcon />
              </IconButton>
              <IconButton
                aria-label={t('routines.deleteRoutine', { name: routine.name })}
                onClick={() => askToDelete(routine)}
              >
                <DeleteIcon />
              </IconButton>
            </CardActions>
          </Card>
        ))}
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

      <ConfirmDialog
        open={isConfirming}
        title={t('routines.deleteTitle')}
        message={t('routines.confirmDelete', { name: toDelete?.name ?? '' })}
        confirmLabel={t('routines.delete')}
        onConfirm={handleDelete}
        onClose={() => setIsConfirming(false)}
      />
    </Box>
  )
}
