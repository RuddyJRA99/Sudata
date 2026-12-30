import { useEffect } from 'react'

export const isWakeLockSupported = 'wakeLock' in navigator

/** Keeps the screen on while active, where the browser allows it. */
export function useWakeLock(isActive: boolean) {
  useEffect(() => {
    if (!isActive || !isWakeLockSupported) return
    let lock: WakeLockSentinel | undefined
    let isRequesting = false
    let cancelled = false

    async function request() {
      const isHeld = lock && !lock.released
      if (isHeld || isRequesting || document.visibilityState !== 'visible') return
      isRequesting = true
      try {
        const sentinel = await navigator.wakeLock.request('screen')
        if (cancelled) await sentinel.release()
        else lock = sentinel
      } catch {
        // Refused, for example on low battery: the routine works anyway.
      } finally {
        isRequesting = false
      }
    }

    // The browser releases the lock when the app is hidden. It can also refuse it
    // or drop it with the app on screen, so every touch asks for it again.
    document.addEventListener('visibilitychange', request)
    window.addEventListener('click', request, true)
    void request()
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', request)
      window.removeEventListener('click', request, true)
      void lock?.release().catch(() => {})
    }
  }, [isActive])
}
