import { useSyncExternalStore } from 'react'
import { listSettings, saveSetting } from '../db/settings.ts'
import { changeLanguage, preloadLanguage, type Language } from '../languages/language.ts'
import { readSettings, type SettingName, type Settings } from './definitions.ts'

// The values in use, kept in memory so screens have them on their first render.
let current = readSettings([])
const subscribers = new Set<() => void>()

/** Loads the saved settings; until then every one has its default value. */
export async function initSettings(): Promise<void> {
  current = readSettings(await listSettings())
}

/** Applies the value only once saved: if saving fails, the previous one stays. */
export async function changeSetting<Name extends SettingName>(
  name: Name,
  value: Settings[Name],
): Promise<void> {
  // Before saving, so a language that cannot be loaded is not saved.
  if (name === 'language') await preloadLanguage(value as Language)
  await saveSetting(name, value)
  current = { ...current, [name]: value }
  subscribers.forEach((notify) => notify())
  if (name === 'language') await changeLanguage(value as Language)
}

export function getSettings(): Settings {
  return current
}

function subscribe(notify: () => void) {
  subscribers.add(notify)
  return () => subscribers.delete(notify)
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSettings)
}
