import AccessTimeIcon from '@mui/icons-material/AccessTime'
import CloseIcon from '@mui/icons-material/Close'
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import PauseIcon from '@mui/icons-material/Pause'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import RepeatIcon from '@mui/icons-material/Repeat'
import TimerIcon from '@mui/icons-material/TimerOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import { ExerciseImages } from '../../exercises/ExerciseImages.tsx'
import { useEventName } from '../../exercises/useEventName.ts'
import { useLanguage } from '../../languages/language.ts'
import { describeWeight } from '../describeWeight.ts'
import { formatDuration, type Step } from '../workout.ts'
import { LANDSCAPE, LANDSCAPE_RING_SIZE, SCREEN } from './layout.ts'
import { Pager, type Page } from './Pager.tsx'
import { Ring } from './Ring.tsx'
import { EventCard } from '../blocks/EventCard.tsx'

/** Small value with the icon that says what it is. */
function Detail({ icon, value }: { icon: ReactNode; value: string }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        color: 'text.secondary',
        fontSize: 'clamp(1rem, 8cqi, 1.5rem)',
        lineHeight: 1,
        '& svg': { fontSize: '1.2em' },
      }}
    >
      {icon}
      <span>{value}</span>
    </Box>
  )
}

/** The main number, as big as the ring allows for its length. */
function BigValue({ value }: { value: string }) {
  return (
    <Typography
      component="p"
      sx={{
        fontSize: `min(32cqi, ${135 / value.length}cqi)`,
        lineHeight: 1,
        fontWeight: 300,
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap',
      }}
    >
      {value}
    </Typography>
  )
}

interface Props {
  step: Step
  nextStep?: Step
  /** Time left of a countdown or rest. */
  remainingMs: number
  isPaused: boolean
  hasSaveError: boolean
  onLeave: () => void
  onNext: () => void
  onTogglePause: () => void
  onSkip: () => void
}

/** The only thing on screen while an event is performed. */
export function EventView(props: Props) {
  const { step, nextStep, remainingMs, isPaused, hasSaveError } = props
  const { onLeave, onNext, onTogglePause, onSkip } = props
  const translation = useLanguage()
  const { t } = translation
  const { event, lap } = step
  const getEventName = useEventName()

  // Announced only if it is outside a series or starts one: later laps repeat what was seen.
  const startsSomethingNew = !nextStep?.lap || nextStep.lap.current === 1
  const nextEvent = nextStep?.event.type !== 'rest' && startsSomethingNew && nextStep?.event

  const color = `event.${event.type}.main`
  const exerciseSlug = event.type === 'rest' ? undefined : event.exerciseSlug

  function getProgress(): number {
    if (event.type !== 'repts') return remainingMs / (event.durationSeconds * 10)
    return lap ? (lap.current / lap.total) * 100 : 100
  }

  function getMainValue(): string {
    if (event.type !== 'repts') return formatDuration(Math.ceil(remainingMs / 1000))
    const { minAmount, maxAmount } = event
    return minAmount === maxAmount ? String(minAmount) : `${minAmount}–${maxAmount}`
  }

  const title = event.type === 'rest' ? t('player.rest') : getEventName(event)
  const description = event.type === 'rest' ? '' : event.description

  const mainButton = {
    flex: 1,
    minHeight: 56,
    fontSize: '1rem',
    bgcolor: color,
    color: `event.${event.type}.onMain`,
    '&:hover': { bgcolor: color },
  }

  const ring = (
    <Box sx={{ height: '100%', display: 'grid', placeItems: 'center' }}>
      <Ring value={getProgress()} color={color}>
        {lap && (
          <Detail
            icon={<RepeatIcon titleAccess={t('player.sets')} />}
            value={`${lap.current}/${lap.total}`}
          />
        )}
        <BigValue value={getMainValue()} />
        {event.type === 'repts' && (
          <Typography color="textSecondary">{t('player.reps')}</Typography>
        )}
        {event.type === 'countdown' && (
          <Detail
            icon={<TimerIcon titleAccess={t('player.duration')} />}
            value={formatDuration(event.durationSeconds)}
          />
        )}
        {event.type !== 'rest' && event.weight > 0 && (
          <Detail
            icon={<FitnessCenterIcon titleAccess={t('player.weight')} />}
            value={describeWeight(event, translation)}
          />
        )}
      </Ring>
    </Box>
  )

  // The center of the view: the ring, and beside it the images of the exercise.
  const pages: Page[] = [{ label: t('player.pageTimer'), icon: <AccessTimeIcon />, content: ring }]
  if (event.type !== 'rest' && exerciseSlug) {
    pages.push({
      label: t('player.pageExercise'),
      icon: <InfoOutlinedIcon />,
      content: (
        // Sized by the space of the ring, which the image fits in without adding height.
        <Box sx={{ height: '100%', containerType: 'size', display: 'grid', placeItems: 'center' }}>
          <ExerciseImages slug={exerciseSlug} type={event.type} />
        </Box>
      ),
    })
  }

  return (
    <Box
      sx={{
        ...SCREEN,
        // What the indicators take from the height left to the ring lying down.
        '--pager-bar': pages.length > 1 ? '44px' : '0px',
        display: 'grid',
        gap: 2,
        maxWidth: 600,
        mx: 'auto',
        gridTemplateColumns: 'minmax(0, 1fr)',
        // The texts give up space first, so they never cover the ring or push the buttons away.
        gridTemplateRows: 'auto minmax(min-content, 1fr) minmax(0, auto) auto',
        gridTemplateAreas: '"title" "ring" "details" "actions"',
        [LANDSCAPE]: {
          maxWidth: 900,
          gridTemplateColumns: 'auto minmax(0, 1fr)',
          gridTemplateRows: 'auto minmax(0, 1fr) auto',
          gridTemplateAreas: '"ring title" "ring details" "ring actions"',
        },
      }}
    >
      <Box
        component="header"
        sx={{ gridArea: 'title', display: 'flex', alignItems: 'flex-start', gap: 1 }}
      >
        <Box sx={{ flex: 1, minWidth: 0, pt: 1 }}>
          <Typography
          variant="h2"
          aria-live="polite"
          sx={{
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            WebkitLineClamp: 2,
          }}
        >
          {title}
        </Typography>
          {hasSaveError && (
            <Typography role="alert" variant="body2" color="error">
              {t('error.saveFailed')}
            </Typography>
          )}
        </Box>
        <IconButton aria-label={t('player.leave')} onClick={onLeave}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box
        sx={{
          gridArea: 'ring',
          minWidth: 0,
          // A column sized by its content cannot take the width from the pages.
          [LANDSCAPE]: { width: LANDSCAPE_RING_SIZE },
        }}
      >
        <Pager pages={pages} resetKey={step} />
      </Box>

      <Box
        sx={{
          gridArea: 'details',
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          minHeight: 0,
          overflowY: 'auto',
          // Keeps them at the bottom, and unlike justifyContent can still be scrolled.
          '& > :first-of-type': { mt: 'auto' },
        }}
      >
        {description && (
          <Typography
            variant="body2"
            color="textSecondary"
            sx={{
              flexShrink: 0,
              textAlign: 'center',
              // Short, so that the notes stay visible below.
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitBoxOrient: 'vertical',
              WebkitLineClamp: 3,
            }}
          >
            {description}
          </Typography>
        )}
        
        {event.notes && (
          <Card
            // Focusable so that long notes can also be scrolled with a keyboard.
            tabIndex={0}
            aria-label={t('player.notes')}
            sx={{
              p: 2,
              flexShrink: 0,
              maxHeight: '18dvh',
              overflowY: 'auto',
              whiteSpace: 'pre-wrap',
              bgcolor: 'roles.surfaceContainerHighest',
            }}
          >
            <Typography variant="body2">{event.notes}</Typography>
          </Card>
        )}

        {
          nextEvent && (
            <div>
              {t('player.nextEvent')}
              <EventCard 
                event={nextEvent}
                errors={[]}
                menu={undefined}
              />
            </div>
          )
        }
      </Box>

      <Box sx={{ gridArea: 'actions', display: 'flex', gap: 1.5 }}>
        <Button
          onClick={onSkip}
          sx={{
            flex: event.type === 'rest' ? 1 : '0 0 auto',
            minHeight: 56,
            fontSize: '1rem',
            color: 'text.primary',
            bgcolor: 'roles.surfaceContainerHighest',
          }}
        >
          {t('player.skip')}
        </Button>
        {event.type === 'repts' && (
          <Button onClick={onNext} sx={mainButton}>
            {t('player.next')}
          </Button>
        )}
        {event.type === 'countdown' && (
          <Button
            onClick={onTogglePause}
            startIcon={isPaused ? <PlayArrowIcon /> : <PauseIcon />}
            sx={mainButton}
          >
            {t(isPaused ? 'player.resume' : 'player.pause')}
          </Button>
        )}
      </Box>
    </Box>
  )
}
