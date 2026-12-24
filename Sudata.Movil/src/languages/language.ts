import { useSyncExternalStore } from 'react'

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
const PREFERENCE_KEY = 'sudata.language'

/** Every language with its name written in that same language. */
export const languages = (Object.keys(loaders) as Language[]).map((code) => {
  const name = new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code
  return { code, name: name.charAt(0).toLocaleUpperCase(code) + name.slice(1) }
})

// The only language in use; initLanguage() loads it before the first render.
let current: { language: Language; texts: Texts } | undefined
let lastRequest = 0
const subscribers = new Set<() => void>()

function isLanguage(code: string | null): code is Language {
  return code !== null && Object.hasOwn(loaders, code)
}

function getPreferredLanguage(): Language {
  try {
    const saved = localStorage.getItem(PREFERENCE_KEY)
    if (isLanguage(saved)) return saved
  } catch {
    // Storage is blocked: use the phone's language.
  }
  return navigator.languages.map((l) => l.split('-')[0]).find(isLanguage) ?? DEFAULT_LANGUAGE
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

/** Loads the saved language or, if there is none, the phone's language. */
export async function initLanguage(): Promise<void> {
  const preferred = getPreferredLanguage()
  try {
    await loadLanguage(preferred)
  } catch (e) {
    if (preferred === DEFAULT_LANGUAGE) throw e
    await loadLanguage(DEFAULT_LANGUAGE)
  }
}

export async function changeLanguage(language: Language): Promise<void> {
  await loadLanguage(language)
  if (current?.language !== language) return
  try {
    localStorage.setItem(PREFERENCE_KEY, language)
  } catch {
    // The change applies to this session even if it cannot be saved.
  }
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
