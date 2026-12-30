import type { StoredSetting } from '../db/settings.ts'
import { isLanguage, languageCodes, type Language, type TextKey } from '../languages/language.ts'

interface Definition {
  labelKey: TextKey
  options: readonly string[]
  defaultValue: string
}

/** Where the language was saved before it was a setting. */
const OLD_LANGUAGE_KEY = 'sudata.language'

/** The language chosen before or, if there is none, the phone's one. */
function getDefaultLanguage(): Language {
  try {
    const saved = localStorage.getItem(OLD_LANGUAGE_KEY)
    if (saved && isLanguage(saved)) return saved
  } catch {
    // Storage is blocked: use the phone's language.
  }
  return navigator.languages.map((l) => l.split('-')[0]).find(isLanguage) ?? 'es'
}

/**
 * Every setting of the app. A new one is added here, with its texts in the language
 * files and its control in the settings screen.
 */
export const SETTINGS = {
  keepScreenOn: {
    labelKey: 'settings.keepScreenOn',
    options: ['never', 'timed', 'always'],
    defaultValue: 'always',
  },
  language: {
    labelKey: 'language.label',
    options: languageCodes,
    defaultValue: getDefaultLanguage(),
  },
} as const satisfies Record<string, Definition>

export type SettingName = keyof typeof SETTINGS

export type Settings = {
  [Name in SettingName]: (typeof SETTINGS)[Name]['options'][number]
}

/** The value of every setting, with its default if the stored one is missing or invalid. */
export function readSettings(stored: StoredSetting[]): Settings {
  const values = new Map(stored.map(({ name, value }) => [name, value]))
  return Object.fromEntries(
    Object.entries(SETTINGS).map(([name, { options, defaultValue }]) => [
      name,
      options.find((option) => option === values.get(name)) ?? defaultValue,
    ]),
  ) as Settings
}
