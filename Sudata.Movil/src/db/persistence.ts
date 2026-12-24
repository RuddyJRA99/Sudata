/**
 * Asks the browser not to delete local data when storage runs low.
 * The browser may refuse; the app still works, but without that guarantee.
 */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false
    return (await navigator.storage.persisted()) || (await navigator.storage.persist())
  } catch {
    return false
  }
}
