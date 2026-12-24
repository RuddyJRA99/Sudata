import CheckIcon from '@mui/icons-material/Check'
import TimerIcon from '@mui/icons-material/TimerOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { useLanguage } from '../../languages/language.ts'
import { formatDuration, getDurationMs, type Workout } from '../workout.ts'
import { SCREEN } from './layout.ts'

interface Props {
  workout: Workout
  hasSaveError: boolean
  onClose: () => void
}

export function FinishedView({ workout, hasSaveError, onClose }: Props) {
  const { t } = useLanguage()
  const seconds = Math.round((getDurationMs(workout) ?? 0) / 1000)

  return (
    <Box
      sx={{
        ...SCREEN,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        maxWidth: 600,
        mx: 'auto',
      }}
    >
      <Box
        role="status"
        sx={{
          m: 'auto',
          flexShrink: 0,
          width: 'min(75vw, 55dvh, 340px)',
          aspectRatio: '1',
          borderRadius: '50%',
          border: 8,
          borderColor: 'primary.main',
          bgcolor: 'roles.primaryContainer',
          color: 'roles.onPrimaryContainer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1,
        }}
      >
        <CheckIcon sx={{ fontSize: 'min(18vw, 14dvh, 80px)' }} />
        <Typography variant="h2" component="p">
          {t('player.completed')}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TimerIcon titleAccess={t('player.totalTime')} />
          <Typography variant="h2" component="p">
            {formatDuration(seconds)}
          </Typography>
        </Box>
      </Box>

      {hasSaveError && (
        <Typography role="alert" color="error">
          {t('error.saveFailed')}
        </Typography>
      )}
      <Button
        variant="contained"
        onClick={onClose}
        sx={{ alignSelf: 'stretch', flexShrink: 0, minHeight: 56, fontSize: '1rem' }}
      >
        {t('player.finish')}
      </Button>
    </Box>
  )
}
