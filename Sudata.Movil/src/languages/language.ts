import { useSyncExternalStore } from 'react'
import { TranslatableError } from './TranslatableError.ts'

/** es.json is the reference: it defines which texts every language must have. */
type Texts = typeof import('./es.json')
export type TextKey = keyof Texts

// To add a language: create its JSON file and add a line here.
// If any text is missing, the build fails.
const loaders = {
  es: () => import('./es.json'),
  en: () => import('./en.json'),
} satisfies Record<string, () => Promise<{ default: Texts }>>

export type Language = keyof typeof loaders

const DEFAULT_LANGUAGE: Language = 'es'

export const languageCodes = Object.keys(loaders) as Language[]

/** The name of a language written in that same language. */
export function getLanguageName(code: Language): string {
  const name = new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code
  return name.charAt(0).toLocaleUpperCase(code) + name.slice(1)
}

// The only language in use; initLanguage() loads it before the first render.
let current: { language: Language; texts: Texts } | undefined
let lastRequest = 0
const subscribers = new Set<() => void>()

export function isLanguage(code: string): code is Language {
  return Object.hasOwn(loaders, code)
}

async function loadLanguage(language: Language): Promise<void> {
  const request = ++lastRequest
  const { default: texts } = await loaders[language]()
  // If another language was chosen while this one was loading, the last one wins.
  if (request !== lastRequest) return
  current = { language, texts }
  document.documentElement.lang = language
  document.title = texts['app.name']
  subscribers.forEach((notify) => notify())
}

/** Loads the language of the first render; the default one if it cannot. */
export async function initLanguage(language: Language): Promise<void> {
  try {
    await loadLanguage(language)
  } catch (e) {
    if (language === DEFAULT_LANGUAGE) throw e
    await loadLanguage(DEFAULT_LANGUAGE)
  }
}

/** Downloads the texts without using them yet, so that changing to them cannot fail. */
export async function preloadLanguage(language: Language): Promise<void> {
  try {
    await loaders[language]()
  } catch {
    throw new TranslatableError('error.languageLoadFailed')
  }
}

export async function changeLanguage(language: Language): Promise<void> {
  await loadLanguage(language)
}

function getCurrent() {
  if (!current) throw new Error('initLanguage() must be called before rendering')
  return current
}

function subscribe(notify: () => void) {
  subscribers.add(notify)
  return () => subscribers.delete(notify)
}

/** Active language and the `t` function to get texts: t('routines.editRoutine', { name }) */
export function useLanguage() {
  const { language, texts } = useSyncExternalStore(subscribe, getCurrent)

  function t(key: TextKey, values: Record<string, string | number> = {}): string {
    return texts[key].replace(/\{(\w+)\}/g, (placeholder, name: string) =>
      String(values[name] ?? placeholder),
    )
  }

  return { language, t }
}
