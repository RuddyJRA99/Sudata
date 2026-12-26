import PauseIcon from '@mui/icons-material/Pause'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { useLanguage, type TextKey } from '../languages/language.ts'
import { getExerciseName, getImageUrl } from './exercises.ts'
import { useExercises } from './useExercises.ts'

/** Time each image is shown while the movement plays. */
const FRAME_MS = 1200

/** Texts of each kind of image: most exercises have two, static ones only one. */
const KINDS: Record<string, { label: TextKey; alternative: TextKey }> = {
  start: { label: 'exercise.labelStart', alternative: 'exercise.imageStart' },
  peak: { label: 'exercise.labelPeak', alternative: 'exercise.imagePeak' },
  main: { label: 'exercise.labelMain', alternative: 'exercise.imageMain' },
}

/** For what floats over the image. */
const OVERLAY = {
  position: 'absolute',
  display: 'flex',
  alignItems: 'center',
  borderRadius: 999,
  bgcolor: 'roles.surfaceContainerHigh',
  color: 'text.primary',
} as const

interface Props {
  /** Exercise of the event. */
  slug: string
  /** Kind of event, which gives the color of the number. */
  type: 'repts' | 'countdown'
}

/**
 * Illustration of an exercise of the list, in one square. With two images it goes
 * from one to the other, to show the movement; pressing it pauses or plays.
 * It fits the closest container with a size, which its parent has to be.
 */
export function ExerciseImages({ slug, type }: Props) {
  const { language, t } = useLanguage()
  const { exercises, hasError } = useExercises()
  const [frame, setFrame] = useState(0)
  // Plays from the start, also with reduced motion: they are two still images, and it can be paused.
  const [isPlaying, setIsPlaying] = useState(true)
  const exercise = exercises?.find(({ id }) => id === slug)
  const variants = exercise?.images.flat ?? []
  const moves = variants.length > 1

  useEffect(() => {
    if (!isPlaying || !moves) return
    const interval = setInterval(() => setFrame((previous) => previous + 1), FRAME_MS)
    return () => clearInterval(interval)
  }, [isPlaying, moves])

  if (hasError) return <Typography color="error">{t('error.exercisesLoadFailed')}</Typography>
  if (!exercise) return null

  const name = getExerciseName(exercise, language)
  const current = frame % variants.length
  const { label } = KINDS[variants[current]] ?? KINDS.main

  return (
    <Box
      component="figure"
      sx={{
        position: 'relative',
        width: 'min(100cqw, 100cqh)',
        aspectRatio: '1',
        m: 0,
        mx: 'auto',
        overflow: 'hidden',
        borderRadius: 5,
        border: 1,
        borderColor: 'roles.outlineVariant',
        // Seen while the images load.
        bgcolor: 'roles.surfaceContainerHighest',
      }}
    >
      {/* All stay loaded, one over another, so that changing does not blink. */}
      {variants.map((variant, index) => (
        <Box
          key={variant}
          component="img"
          src={getImageUrl(exercise, variant)}
          alt={t((KINDS[variant] ?? KINDS.main).alternative, { name })}
          aria-hidden={index !== current}
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: index === current ? 1 : 0,
            transition: 'opacity 0.25s',
          }}
        />
      ))}

      {/* Says the same as the alternative text, so screen readers skip it. */}
      <Box
        component="figcaption"
        aria-hidden
        sx={{ ...OVERLAY, left: 8, bottom: 8, gap: 1, p: 0.5, pr: 1.5, typography: 'body2' }}
      >
        {moves && (
          <Box
            component="span"
            sx={{
              display: 'grid',
              placeItems: 'center',
              width: 24,
              height: 24,
              borderRadius: '50%',
              bgcolor: `event.${type}.main`,
              color: `event.${type}.onMain`,
            }}
          >
            {current + 1}
          </Box>
        )}
        <Box component="span" sx={{ pl: moves ? 0 : 1, py: 0.25 }}>
          {t(label)}
        </Box>
      </Box>

      {moves && (
        // The whole image is the button, so that it is easy to press.
        <ButtonBase
          aria-label={t(isPlaying ? 'exercise.pause' : 'exercise.play')}
          onClick={() => setIsPlaying(!isPlaying)}
          sx={{ position: 'absolute', inset: 0 }}
        >
          <Box sx={{ ...OVERLAY, right: 8, bottom: 8, p: 0.75 }}>
            {isPlaying ? <PauseIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
          </Box>
        </ButtonBase>
      )}
    </Box>
  )
}
