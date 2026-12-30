import { db } from './db.ts'

/** Only what the user changed; the rest takes its default value. */
export interface StoredSetting {
  name: string
  value: unknown
}

export function listSettings(): Promise<StoredSetting[]> {
  return db.settings.toArray()
}

/** Creates the setting or replaces its value. */
export async function saveSetting(name: string, value: unknown): Promise<void> {
  await db.settings.put({ name, value })
}
