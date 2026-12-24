import type { TextKey } from './language.ts'

/** Error whose message is shown to the user in the active language. */
export class TranslatableError extends Error {
  readonly key: TextKey

  constructor(key: TextKey) {
    super(key)
    this.name = 'TranslatableError'
    this.key = key
  }
}
