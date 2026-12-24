import { expect, test } from 'vitest'
import { getIntensityLevel } from './routine.ts'

test('groups the intensities in three levels', () => {
  expect([1, 3].map(getIntensityLevel)).toEqual(['low', 'low'])
  expect([4, 6].map(getIntensityLevel)).toEqual(['medium', 'medium'])
  expect([7, 10].map(getIntensityLevel)).toEqual(['high', 'high'])
})
