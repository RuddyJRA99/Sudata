import CloseIcon from '@mui/icons-material/Close'
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import IconButton from '@mui/material/IconButton'
import Popover from '@mui/material/Popover'
import Typography from '@mui/material/Typography'
import { useEffect, useId, useState, type MouseEvent, type ReactNode } from 'react'
import { ExerciseImages } from '../../exercises/ExerciseImages.tsx'
import { useEventName } from '../../exercises/useEventName.ts'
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
  /** Without it, pressing the card expands it to show everything about the event. */
  onEdit?: () => void
}

/** Summary of an event; pressing it opens its fields, or all its information. */
export function EventCard({ event, errors, menu, onEdit }: Props) {
  const translation = useLanguage()
  const { t } = translation
  const { color, name } = APPEARANCE[event.type]
  const getEventName = useEventName()
  const title = event.type === 'rest' ? t(name) : getEventName(event) || t('blocks.unnamed')
  const titleId = useId()
  // The card the expanded one grows from; null while it is closed.
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  // The height of the expanded card is measured on opening; rotating the phone would break it.
  useEffect(() => {
    if (!anchor) return
    const close = () => setAnchor(null)
    window.addEventListener('resize', close)
    return () => window.removeEventListener('resize', close)
  }, [anchor])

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

  function handleClick({ currentTarget }: MouseEvent<HTMLButtonElement>) {
    if (onEdit) onEdit()
    else setAnchor(currentTarget.parentElement)
  }

  const facts = (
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
  )

  const borderColor = errors.length > 0 ? 'error.main' : color

  return (
    <Card
      sx={{
        display: 'flex',
        alignItems: 'center',
        borderLeft: 6,
        borderColor,
        bgcolor: 'roles.surfaceContainerHigh',
      }}
    >
      <ButtonBase
        onClick={handleClick}
        aria-haspopup={onEdit ? undefined : 'dialog'}
        aria-expanded={onEdit ? undefined : anchor !== null}
        sx={{
          flex: 1,
          minWidth: 0,
          minHeight: 64,
          gap: 1.5,
          py: 1,
          px: 1.5,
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
          {facts}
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

      {/* Shares the bottom edge of the card and reaches the top of the screen. Nothing is darkened. */}
      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-labelledby': titleId,
            sx: {
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              width: anchor?.offsetWidth,
              height:
                anchor &&
                `calc(${anchor.getBoundingClientRect().bottom}px - env(safe-area-inset-top) - 16px)`,
              borderLeft: 6,
              borderColor,
              borderRadius: 5,
              // What is behind shows through, blurred so that the text stays readable.
              bgcolor: (theme) =>
                `color-mix(in srgb, ${(theme.vars ?? theme).palette.roles.surfaceContainerHigh} 60%, transparent)`,
              // Dark mode paints a solid veil over papers.
              backgroundImage: 'none',
              backdropFilter: 'blur(12px)',
              // Safari before 18 needs the prefix.
              WebkitBackdropFilter: 'blur(12px)',
              overflowWrap: 'anywhere',
            },
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1.5,
            p: 1.5,
            borderBottom: 1,
            borderColor: 'roles.outlineVariant',
          }}
        >
          <BlockIcon type={event.type} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography id={titleId} variant="h3" component="h2">
              {title}
            </Typography>
            {facts}
          </Box>
          <IconButton aria-label={t('dialog.close')} onClick={() => setAnchor(null)}>
            <CloseIcon />
          </IconButton>
        </Box>
        {/* Every detail of the exercise goes here; it scrolls below the fixed header. */}
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            // The image of the exercise fits in this space.
            containerType: 'size',
            p: 1.5,
          }}
        >
          {event.type !== 'rest' && event.exerciseSlug && (
            <ExerciseImages slug={event.exerciseSlug} type={event.type} />
          )}
        </Box>
      </Popover>
    </Card>
  )
}
