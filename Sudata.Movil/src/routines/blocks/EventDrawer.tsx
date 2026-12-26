import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { useId } from 'react'
import { getExerciseName, type Exercise } from '../../exercises/exercises.ts'
import { useExercises } from '../../exercises/useExercises.ts'
import { useLanguage, type TextKey } from '../../languages/language.ts'
import { WEIGHT_UNITS, type RoutineEvent, type WeightUnit } from '../routine.ts'
import { APPEARANCE } from './appearance.ts'
import { BlockIcon } from './BlockIcon.tsx'
import { ExercisePicker } from './ExercisePicker.tsx'

type NumberProperty = 'minAmount' | 'maxAmount' | 'durationSeconds' | 'weight'

interface Props {
  open: boolean
  /** Kept while the drawer closes; null before the first time. */
  event: RoutineEvent | null
  /** Message of the problem to show in a field, if it has one. */
  getError: (property: string) => string | undefined
  onChange: (event: RoutineEvent) => void
  onClose: () => void
}

/** Fields of one event. Changes apply as they are written. */
export function EventDrawer({ open, event, getError, onChange, onClose }: Props) {
  const { language, t } = useLanguage()
  const titleId = useId()
  const { exercises } = useExercises()
  // With an exercise there is no name to write: it is the one of the exercise.
  const hasExercise =
    !!event && event.type !== 'rest' && !!exercises?.some(({ id }) => id === event.exerciseSlug)

  function fieldProps(property: string) {
    const message = getError(property)
    return { error: message !== undefined, helperText: message }
  }

  function textField(property: 'name' | 'description' | 'notes', label: TextKey) {
    if (!event) return null
    const value = property === 'notes' ? event.notes : event.type !== 'rest' ? event[property] : ''
    return (
      <TextField
        label={t(label)}
        multiline={property !== 'name'}
        value={value}
        onChange={(e) => onChange({ ...event, [property]: e.target.value })}
        {...fieldProps(property)}
      />
    )
  }

  function handleExercise(exercise: Exercise | null) {
    if (!event || event.type === 'rest') return
    // The chosen exercise names the event; removing it leaves the name as it was.
    const name = exercise ? getExerciseName(exercise, language) : event.name
    onChange({ ...event, name, exerciseSlug: exercise?.id })
  }

  // Uncontrolled, so that the field is not rewritten in the middle of typing "0.5".
  function numberField(property: NumberProperty, label: TextKey, value: number) {
    if (!event) return null
    const isWeight = property === 'weight'
    // An empty weight means none; the other numbers are required.
    const empty = isWeight ? 0 : Number.NaN
    return (
      <TextField
        type="number"
        label={t(label)}
        defaultValue={Number.isNaN(value) || (isWeight && value === 0) ? '' : value}
        onChange={(e) =>
          onChange({
            ...event,
            [property]: e.target.value === '' ? empty : Number(e.target.value),
          })
        }
        slotProps={{
          htmlInput: {
            min: isWeight ? 0 : 1,
            step: isWeight ? 'any' : 1,
            inputMode: isWeight ? 'decimal' : 'numeric',
          },
        }}
        sx={{ flex: 1, minWidth: 0 }}
        {...fieldProps(property)}
      />
    )
  }

  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          role: 'dialog',
          'aria-labelledby': titleId,
          sx: {
            maxWidth: 600,
            mx: 'auto',
            maxHeight: '92dvh',
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            px: 2,
            pt: 2,
            pb: 'calc(env(safe-area-inset-bottom) + 16px)',
          },
        },
      }}
    >
      {event && (
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <BlockIcon type={event.type} />
            <Typography id={titleId} variant="h2">
              {t(APPEARANCE[event.type].name)}
            </Typography>
          </Box>

          {event.type !== 'rest' && (
            <>
              <ExercisePicker
                slug={event.exerciseSlug}
                autoFocus={!event.name && !event.exerciseSlug}
                onChange={handleExercise}
              />
              {(!hasExercise || getError('name')) && textField('name', 'blocks.name')}
            </>
          )}
          {event.type === 'repts' ? (
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
              {numberField('minAmount', 'blocks.minAmount', event.minAmount)}
              {numberField('maxAmount', 'blocks.maxAmount', event.maxAmount)}
            </Box>
          ) : (
            numberField('durationSeconds', 'blocks.duration', event.durationSeconds)
          )}
          {event.type !== 'rest' && (
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
              {numberField('weight', 'blocks.weight', event.weight)}
              {/* The number stays as written: the unit says what it means. */}
              <ToggleButtonGroup
                exclusive
                aria-label={t('blocks.weightUnit')}
                value={event.weightUnit}
                // null when the chosen one is pressed again: one is always required.
                onChange={(_, weightUnit: WeightUnit | null) =>
                  weightUnit && onChange({ ...event, weightUnit })
                }
              >
                {WEIGHT_UNITS.map((unit) => (
                  <ToggleButton
                    key={unit}
                    value={unit}
                    aria-label={t(`unit.${unit}Name`)}
                    sx={{ height: 56, minWidth: 56 }}
                  >
                    {t(`unit.${unit}`)}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Box>
          )}
          {event.type !== 'rest' && textField('description', 'blocks.description')}
          {textField('notes', 'blocks.notes')}

          <Button variant="contained" onClick={onClose} sx={{ flexShrink: 0 }}>
            {t('blocks.done')}
          </Button>
        </Stack>
      )}
    </Drawer>
  )
}
