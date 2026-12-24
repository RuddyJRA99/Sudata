import FitnessCenterIcon from '@mui/icons-material/FitnessCenter'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import { useLanguage } from '../../languages/language.ts'
import { describeWeight } from '../describeWeight.ts'
import type { RoutineEvent } from '../routine.ts'
import { formatDuration } from '../workout.ts'
import { APPEARANCE } from './appearance.ts'
import { BlockIcon } from './BlockIcon.tsx'

interface Props {
  event: RoutineEvent
  errors: string[]
  menu: ReactNode
  onEdit: () => void
}

/** Summary of an event; pressing it opens its fields. */
export function EventCard({ event, errors, menu, onEdit }: Props) {
  const translation = useLanguage()
  const { t } = translation
  const { color, name } = APPEARANCE[event.type]
  const title = event.type === 'rest' ? t(name) : event.name || t('blocks.unnamed')

  function getTarget(): string {
    if (event.type !== 'repts') {
      const seconds = event.durationSeconds
      return Number.isInteger(seconds) && seconds > 0 ? formatDuration(seconds) : '–'
    }
    const { minAmount, maxAmount } = event
    const show = (amount: number) => (Number.isNaN(amount) ? '–' : amount)
    return minAmount === maxAmount
      ? t('workout.targetExact', { amount: show(minAmount) })
      : t('workout.targetRange', { min: show(minAmount), max: show(maxAmount) })
  }

  return (
    <Card
      sx={{
        display: 'flex',
        alignItems: 'center',
        borderLeft: 6,
        borderColor: errors.length > 0 ? 'error.main' : color,
        bgcolor: 'roles.surfaceContainerHigh',
      }}
    >
      <ButtonBase
        onClick={onEdit}
        sx={{
          flex: 1,
          minWidth: 0,
          minHeight: 64,
          gap: 1.5,
          py: 1,
          pl: 1.5,
          justifyContent: 'flex-start',
          textAlign: 'left',
          '&.Mui-focusVisible': { bgcolor: 'action.focus' },
        }}
      >
        <BlockIcon type={event.type} />
        <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <Typography variant="h3" component="span" sx={{ display: 'block' }}>
            {title}
          </Typography>
          <Box
            component="span"
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              columnGap: 1.5,
              color: 'text.secondary',
              typography: 'body2',
            }}
          >
            <span>{getTarget()}</span>
            {event.type !== 'rest' && event.weight > 0 && (
              <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <FitnessCenterIcon titleAccess={t('player.weight')} sx={{ fontSize: '1rem' }} />
                {describeWeight(event, translation)}
              </Box>
            )}
          </Box>
          {event.notes && (
            <Typography
              variant="body2"
              color="textSecondary"
              component="span"
              sx={{
                display: '-webkit-box',
                overflow: 'hidden',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: 1,
                fontStyle: 'italic',
              }}
            >
              {event.notes}
            </Typography>
          )}
          {errors.map((error) => (
            <Typography
              key={error}
              variant="body2"
              color="error"
              component="span"
              sx={{ display: 'block' }}
            >
              {error}
            </Typography>
          ))}
        </Box>
      </ButtonBase>
      {menu}
    </Card>
  )
}
