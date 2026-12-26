import type { Language } from '../languages/language.ts'

// Data: RepDB (https://repdb.co), Free Tier License: ExerciseDataCredit must stay visible.
// free.json is the file of that tier, as downloaded: do not edit it.

/** What is used of an exercise; the field names are those of the data. */
export interface Exercise {
  id: string
  name_en: string
  name_de: string
  name_es: string
  category: string
  /** Kinds of image it has in public/exercises/images, by style. */
  images: { flat: string[] }
}

/** Every language of the app says here which of the names it shows. */
const NAME_FIELD = { es: 'name_es', en: 'name_en' } satisfies Record<Language, keyof Exercise>

/** Downloaded only when needed: most screens do not use the list. */
export async function loadExercises(): Promise<Exercise[]> {
  const { default: list } = await import('./free.json')
  return list.exercises
}

export function getImageUrl({ id }: Exercise, variant: string): string {
  return `${import.meta.env.BASE_URL}exercises/images/flat/${id}-${variant}.webp`
}

export function getExerciseName(exercise: Exercise, language: Language): string {
  return exercise[NAME_FIELD[language]]
}

/** Its name in every language of the data, without repeating the equal ones. */
export function getExerciseNames({ name_es, name_en, name_de }: Exercise): string[] {
  return [...new Set([name_es, name_en, name_de])]
}

/** Ignores capitals and accents: "extension" finds "Extensión". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replaceAll('ß', 'ss')
}

/**
 * Exercises with every word of the query in their names, of any language.
 * Those with a name that starts with the query go first.
 */
export function searchExercises(exercises: Exercise[], query: string): Exercise[] {
  const search = normalize(query).trim()
  const words = search.split(/\s+/)
  const starting: Exercise[] = []
  const others: Exercise[] = []
  for (const exercise of exercises) {
    const names = getExerciseNames(exercise).map(normalize)
    const all = names.join(' ')
    if (!words.every((word) => all.includes(word))) continue
    const list = names.some((name) => name.startsWith(search)) ? starting : others
    list.push(exercise)
  }
  return [...starting, ...others]
}
