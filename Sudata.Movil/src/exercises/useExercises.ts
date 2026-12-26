import { useEffect, useState } from 'react'
import { loadExercises, type Exercise } from './exercises.ts'

// Kept once loaded, so that later screens show the right names from their first frame.
let loaded: Exercise[] | null = null

/** The list of exercises; null while it loads, or if it could not be loaded. */
export function useExercises() {
  const [exercises, setExercises] = useState(loaded)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    loadExercises().then(
      (list) => {
        loaded = list
        setExercises(list)
      },
      (error: unknown) => {
        console.error(error)
        setHasError(true)
      },
    )
  }, [])

  return { exercises, hasError }
}
