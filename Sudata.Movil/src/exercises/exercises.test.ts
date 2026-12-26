// The app has no Node types; this test reads the files of public/.
/// <reference types="node" />
import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { getImageUrl, loadExercises, searchExercises } from './exercises.ts'

const exercises = await loadExercises()
const slugs = (query: string) => searchExercises(exercises, query).map(({ id }) => id)

describe('exercises', () => {
  it('has a different id for each exercise', () => {
    expect(new Set(exercises.map(({ id }) => id)).size).toBe(exercises.length)
  })

  it.each(['Press Arnold', 'arnold press', 'PRESS  arnold'])('finds %j', (query) => {
    expect(slugs(query)).toContain('arnold-press')
  })

  it('searches the three languages, ignoring accents', () => {
    expect(slugs('extension de espalda')).toContain('back-extension')
    expect(slugs('ruckenstreckung')).toContain('back-extension')
    expect(slugs('back extension')).toContain('back-extension')
  })

  it('puts first the names that start with the query', () => {
    expect(slugs('arnold')[0]).toBe('arnold-press')
  })

  it('returns everything without a query, and nothing for an unknown one', () => {
    expect(slugs('')).toHaveLength(exercises.length)
    expect(slugs('qqqq')).toEqual([])
  })

  it('has the file of every image', () => {
    const missing = exercises.flatMap((exercise) =>
      exercise.images.flat
        .map((variant) => `public${getImageUrl(exercise, variant)}`)
        .filter((path) => !existsSync(path)),
    )
    expect(missing).toEqual([])
  })
})
