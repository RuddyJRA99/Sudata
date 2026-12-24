import { expect, it } from 'vitest'
import { isValidAchieved } from './workout.ts'

it.each([[null, true], [0, true], [18, true], [-1, false], [1.5, false], [NaN, false]])(
  'achieved %s is valid: %s',
  (achieved, valid) => expect(isValidAchieved(achieved)).toBe(valid),
)
