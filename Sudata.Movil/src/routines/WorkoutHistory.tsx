import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import TimerIcon from '@mui/icons-material/TimerOutlined'
import Accordion from '@mui/material/Accordion'
import AccordionActions from '@mui/material/AccordionActions'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog.tsx'
import { deleteWorkout, listWorkouts, updateAchieved } from '../db/workouts.ts'
import { TranslatableError } from '../languages/TranslatableError.ts'
import { useEventName } from '../exercises/useEventName.ts'
import { useLanguage, type TextKey } from '../languages/language.ts'
import { describeWeight } from './describeWeight.ts'
import type { Routine } from './routine.ts'
import { formatDuration, getDurationMs, type SetResult, type Workout } from './workout.ts'

interface Props {
  routine: Routine
}

/** Earlier times the routine was performed; their repetitions can be corrected. */
export function WorkoutHistory({ routine }: Props) {
  const translation = useLanguage()
  const { language, t } = translation
  const getEventName = useEventName()
  const [error, setError] = useState<TextKey | null>(null)
  // Kept after closing, so the text does not vanish during the closing animation.
  const [toDelete, setToDelete] = useState<Workout | null>(null)
  const [isConfirming, setIsConfirming] = useState(false)
  const workouts = useLiveQuery(() => listWorkouts(routine.id), [routine.id])
  const dateFormat = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' })

  async function run(action: () => Promise<void>, fallback: TextKey) {
    try {
      await action()
      setError(null)
    } catch (e) {
      setError(e instanceof TranslatableError ? e.key : fallback)
    }
  }

  function handleAchieved(id: string, setIndex: number, text: string) {
    const achieved = text === '' ? null : Number(text)
    void run(() => updateAchieved(id, setIndex, achieved), 'error.saveFailed')
  }

  function askToDelete(record: Workout) {
    setToDelete(record)
    setIsConfirming(true)
  }

  function handleDelete() {
    setIsConfirming(false)
    if (!toDelete) return
    const { id } = toDelete
    void run(() => deleteWorkout(id), 'error.deleteFailed')
  }

  function describeDuration(record: Workout) {
    const duration = getDurationMs(record)
    if (duration === null) return null
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
        <TimerIcon fontSize="small" titleAccess={t('player.totalTime')} />
        <Typography variant="body2">{formatDuration(Math.round(duration / 1000))}</Typography>
      </Box>
    )
  }

  const describeSet = (set: SetResult) =>
    t('workout.set', { name: getEventName(set), number: set.setNumber })

  function describeTarget(set: SetResult): string {
    const { minAmount, maxAmount } = set
    const reps =
      minAmount === maxAmount
        ? t('workout.targetExact', { amount: minAmount })
        : t('workout.targetRange', { min: minAmount, max: maxAmount })
    if (set.weight === 0) return reps
    return `${reps} · ${describeWeight(set, translation)}`
  }

  return (
    <Stack spacing={2} sx={{ overflowWrap: 'anywhere' }}>
      {error && <Alert severity="error">{t(error)}</Alert>}
      {workouts?.length === 0 && (
        <Typography color="textSecondary">{t('workout.historyEmpty')}</Typography>
      )}

      {workouts?.map((record) => (
        <Accordion key={record.id}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2, rowGap: 0.5 }}>
              <span>{dateFormat.format(record.startedAt)}</span>
              {describeDuration(record)}
              {record.isIncomplete && (
                <Typography variant="body2" color="textSecondary">
                  {t('workout.incomplete')}
                </Typography>
              )}
            </Box>
          </AccordionSummary>
          <AccordionDetails sx={{ p: 0 }}>
            {record.results.length === 0 && (
              <Typography sx={{ px: 2 }}>{t('workout.noSets')}</Typography>
            )}
            <List disablePadding>
              {record.results.map((set, index) => (
                <ListItem key={index} sx={{ gap: 2 }}>
                  <ListItemText primary={describeSet(set)} secondary={describeTarget(set)} />
                  {/* Uncontrolled: saving takes a moment and must not undo what is being typed. */}
                  <TextField
                    type="number"
                    label={t('workout.achieved')}
                    defaultValue={set.achieved ?? ''}
                    onChange={(e) => handleAchieved(record.id, index, e.target.value)}
                    slotProps={{
                      htmlInput: {
                        min: 0,
                        inputMode: 'numeric',
                        'aria-label': `${describeSet(set)}, ${describeTarget(set)}, ${t('workout.achieved')}`,
                      },
                    }}
                    sx={{ width: 104, flexShrink: 0 }}
                  />
                </ListItem>
              ))}
            </List>
          </AccordionDetails>
          <AccordionActions>
            <Button color="error" onClick={() => askToDelete(record)}>
              {t('workout.delete')}
            </Button>
          </AccordionActions>
        </Accordion>
      ))}

      <ConfirmDialog
        open={isConfirming}
        title={t('workout.deleteTitle')}
        message={t('workout.confirmDelete', {
          date: toDelete ? dateFormat.format(toDelete.startedAt) : '',
        })}
        confirmLabel={t('workout.delete')}
        onConfirm={handleDelete}
        onClose={() => setIsConfirming(false)}
      />
    </Stack>
  )
}
