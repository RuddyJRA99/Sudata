import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import {
  getExerciseName,
  getImageUrl,
  searchExercises,
  type Exercise,
} from '../../exercises/exercises.ts'
import { useExercises } from '../../exercises/useExercises.ts'
import { useLanguage } from '../../languages/language.ts'

/** Drawing hundreds of options makes a phone slow: searching narrows them. */
const MAX_OPTIONS = 50

/** Big enough to recognize the exercise, small enough to see several options. */
const THUMBNAIL_SIZE = 56

interface Props {
  /** Exercise of the event, if it has one. */
  slug: string | undefined
  autoFocus: boolean
  onChange: (exercise: Exercise | null) => void
}

/** Dropdown to choose an exercise of the list, searching its name in any language. */
export function ExercisePicker({ slug, autoFocus, onChange }: Props) {
  const { language, t } = useLanguage()
  const { exercises, hasError } = useExercises()

  const selected = exercises?.find((exercise) => exercise.id === slug) ?? null

  function getMessage(): string | undefined {
    if (hasError) return t('error.exercisesLoadFailed')
    // Written in the JSON of the routine, but not in the list.
    if (slug && exercises && !selected) return t('exercise.unknown', { slug })
  }
  const message = getMessage()

  return (
    <Autocomplete
      options={exercises ?? []}
      value={selected}
      loading={!exercises && !hasError}
      autoHighlight
      onChange={(_, exercise) => onChange(exercise)}
      getOptionKey={(exercise) => exercise.id}
      getOptionLabel={(exercise) => getExerciseName(exercise, language)}
      isOptionEqualToValue={(option, value) => option.id === value.id}
      filterOptions={(options, { inputValue }) =>
        searchExercises(options, inputValue).slice(0, MAX_OPTIONS)
      }
      renderOption={({ key, ...props }, exercise) => {
        const { flat } = exercise.images
        // The peak of the movement tells exercises apart better than the start.
        const variant = flat.includes('peak') ? 'peak' : flat[0]
        return (
          <Box component="li" key={key} {...props} sx={{ gap: 1.5 }}>
            {/* Decorative: the name beside it already says what it is. */}
            <Box
              component="img"
              src={getImageUrl(exercise, variant)}
              alt=""
              loading="lazy"
              decoding="async"
              width={THUMBNAIL_SIZE}
              height={THUMBNAIL_SIZE}
              sx={{
                flexShrink: 0,
                objectFit: 'cover',
                borderRadius: 2,
                bgcolor: 'roles.surfaceContainerHighest',
              }}
            />
            <Typography sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
              {getExerciseName(exercise, language)}
            </Typography>
          </Box>
        )
      }}
      noOptionsText={t('exercise.noResults')}
      loadingText={t('exercise.loading')}
      openText={t('exercise.open')}
      closeText={t('exercise.close')}
      clearText={t('exercise.clear')}
      // Short, so that it fits above the keyboard of the phone.
      slotProps={{ listbox: { sx: { maxHeight: '35dvh' } } }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={t('exercise.search')}
          autoFocus={autoFocus}
          error={message !== undefined}
          helperText={message}
        />
      )}
    />
  )
}
