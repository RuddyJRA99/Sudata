import { afterEach, expect, it, vi } from 'vitest'
import { readSettings, SETTINGS } from './definitions.ts'

const defaults = { keepScreenOn: 'always', language: SETTINGS.language.defaultValue }

afterEach(() => vi.unstubAllGlobals())

it('uses the default of a setting without a stored row', () => {
  expect(readSettings([])).toEqual(defaults)
})

it('uses the stored value', () => {
  const stored = [
    { name: 'keepScreenOn', value: 'timed' },
    { name: 'language', value: 'en' },
  ]
  expect(readSettings(stored)).toEqual({ keepScreenOn: 'timed', language: 'en' })
})

it.each(['sometimes', 1, null, undefined])('ignores the invalid value %s', (value) => {
  const stored = [
    { name: 'keepScreenOn', value },
    { name: 'language', value },
  ]
  expect(readSettings(stored)).toEqual(defaults)
})

it('ignores an unknown setting', () => {
  expect(readSettings([{ name: 'removedSetting', value: 'never' }])).toEqual(defaults)
})

it.each([
  ['en', 'es-CR', 'en'],
  [null, 'en-US', 'en'],
  [null, 'fr-FR', 'es'],
])('takes the default language: saved %s, phone %s', async (saved, phone, expected) => {
  vi.stubGlobal('localStorage', { getItem: () => saved })
  vi.stubGlobal('navigator', { languages: [phone] })
  vi.resetModules()
  const fresh = await import('./definitions.ts')
  expect(fresh.SETTINGS.language.defaultValue).toBe(expected)
})
