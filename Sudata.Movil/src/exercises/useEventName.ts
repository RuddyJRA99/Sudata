import { useLanguage } from '../languages/language.ts'
import { getExerciseName } from './exercises.ts'
import { useExercises } from './useExercises.ts'

/**
 * Returns the function that gives the name to show for an event, or for the record
 * of one: that of its exercise, or the written one if it has none.
 */
export function useEventName() {
  const { language } = useLanguage()
  const { exercises } = useExercises()

  return ({ name, exerciseSlug }: { name: string; exerciseSlug?: string }): string => {
    const exercise = exerciseSlug && exercises?.find(({ id }) => id === exerciseSlug)
    return exercise ? getExerciseName(exercise, language) : name
  }
}
