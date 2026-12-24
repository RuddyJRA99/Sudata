import Box from '@mui/material/Box'
import FormControl from '@mui/material/FormControl'
import FormHelperText from '@mui/material/FormHelperText'
import FormLabel from '@mui/material/FormLabel'
import Slider from '@mui/material/Slider'
import Typography from '@mui/material/Typography'
import { useId } from 'react'
import { useLanguage } from '../languages/language.ts'
import {
  getIntensityLevel,
  INTENSITY_LEVELS,
  MAX_INTENSITY,
  MIN_INTENSITY,
} from './routine.ts'

const INTENSITIES = Array.from(
  { length: MAX_INTENSITY - MIN_INTENSITY + 1 },
  (_, index) => MIN_INTENSITY + index,
)
const SCALE_HEIGHT = 96
/** Height of the first bar, in % of the scale; the last one takes it all. */
const FIRST_BAR_HEIGHT = 25
/** The slider goes from the center of the first bar to the center of the last one. */
const HALF_BAR = 50 / INTENSITIES.length

interface Props {
  value: number
  error?: string
  onChange: (value: number) => void
}

/** Rising bars, filled up to the chosen intensity with the color of its level. */
export function IntensityField({ value, error, onChange }: Props) {
  const { t } = useLanguage()
  const id = useId()
  const level = getIntensityLevel(value)

  return (
    <FormControl error={error !== undefined}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: 1 }}>
        <FormLabel id={id}>{t('routine.intensity')}</FormLabel>
        <Typography variant="h2" component="span" aria-hidden>
          {value} · {t(`intensity.${level}`)}
        </Typography>
      </Box>

      <Box
        sx={{
          position: 'relative',
          height: SCALE_HEIGHT,
          borderRadius: 2,
          '&:has(.Mui-focusVisible)': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: 4,
          },
        }}
      >
        <Box aria-hidden sx={{ display: 'flex', alignItems: 'flex-end', height: '100%' }}>
          {INTENSITIES.map((step, index) => (
            <Box
              key={step}
              sx={{ flex: 1, px: '3px', height: `${getBarHeight(index)}%` }}
            >
              <Box
                sx={{
                  height: '100%',
                  borderRadius: 1.5,
                  bgcolor: step <= value ? `intensity.${level}` : 'roles.surfaceContainerHighest',
                  transition: 'background-color 150ms',
                }}
              />
            </Box>
          ))}
        </Box>
        {/* Invisible: it only provides the gestures, the keyboard and the accessibility. */}
        <Slider
          aria-labelledby={id}
          getAriaValueText={(step) => `${step}, ${t(`intensity.${getIntensityLevel(step)}`)}`}
          min={MIN_INTENSITY}
          max={MAX_INTENSITY}
          value={value}
          onChange={(_, step) => onChange(step as number)}
          sx={{
            position: 'absolute',
            top: 0,
            left: `${HALF_BAR}%`,
            width: `${100 - 2 * HALF_BAR}%`,
            height: '100%',
            '&&': { p: 0 },
            opacity: 0,
            // Sliding sideways changes the value; up or down still scrolls the page.
            touchAction: 'pan-y',
            // Extends the touch area to the outer half of the first and last bars.
            '&::before': { content: '""', position: 'absolute', inset: '0 -6%' },
          }}
        />
      </Box>

      <Box aria-hidden sx={{ display: 'flex', mt: 1 }}>
        {INTENSITY_LEVELS.map((name) => (
          <Typography
            key={name}
            variant="caption"
            sx={{
              // As wide as the bars of its level.
              flex: INTENSITIES.filter((step) => getIntensityLevel(step) === name).length,
              mx: '3px',
              pt: 0.5,
              textAlign: 'center',
              borderTop: '3px solid',
              borderColor: name === level ? `intensity.${name}` : 'divider',
              color: name === level ? 'text.primary' : 'text.secondary',
              fontWeight: name === level ? 700 : 400,
            }}
          >
            {t(`intensity.${name}`)}
          </Typography>
        ))}
      </Box>
      {error && <FormHelperText role="alert">{error}</FormHelperText>}
    </FormControl>
  )
}

function getBarHeight(index: number): number {
  return FIRST_BAR_HEIGHT + ((100 - FIRST_BAR_HEIGHT) * index) / (INTENSITIES.length - 1)
}
