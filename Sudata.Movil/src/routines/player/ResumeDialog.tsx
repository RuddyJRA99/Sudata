import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import { useId } from 'react'
import { useLanguage } from '../../languages/language.ts'
import type { Routine } from '../routine.ts'
import type { Workout } from '../workout.ts'

export interface PendingRun {
  routine: Routine
  workout: Workout
}

interface Props {
  open: boolean
  /** null before the first time it opens. */
  pending: PendingRun | null
  onResume: (pending: PendingRun) => void
  onRestart: (pending: PendingRun) => void
  onClose: () => void
}

/** Asks what to do when starting a routine that was left unfinished. */
export function ResumeDialog({ open, pending, onResume, onRestart, onClose }: Props) {
  const { t } = useLanguage()
  const id = useId()
  const session = pending?.workout.session

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-message`}
    >
      <DialogTitle id={`${id}-title`}>{t('resume.title')}</DialogTitle>
      <DialogContent>
        <DialogContentText id={`${id}-message`} sx={{ overflowWrap: 'anywhere' }}>
          {session &&
            t('resume.message', {
              name: pending.routine.name,
              current: session.stepIndex + 1,
              total: session.steps.length,
            })}
        </DialogContentText>
      </DialogContent>
      <DialogActions disableSpacing sx={{ flexDirection: 'column', alignItems: 'stretch', gap: 1 }}>
        <Button autoFocus variant="contained" onClick={() => pending && onResume(pending)}>
          {t('resume.resume')}
        </Button>
        <Button variant="tonal" onClick={() => pending && onRestart(pending)}>
          {t('resume.restart')}
        </Button>
        <Button onClick={onClose}>{t('dialog.cancel')}</Button>
      </DialogActions>
    </Dialog>
  )
}
