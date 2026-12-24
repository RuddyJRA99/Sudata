import { useEffect } from 'react'

/** Keeps the screen on, where the browser allows it. */
export function useWakeLock(isActive: boolean) {
  useEffect(() => {
    if (!isActive || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | undefined
    let cancelled = false

    async function request() {
      if (document.visibilityState !== 'visible') return
      try {
        const sentinel = await navigator.wakeLock.request('screen')
        if (cancelled) await sentinel.release()
        else lock = sentinel
      } catch {
        // Refused, for example on low battery: the routine works anyway.
      }
    }

    // The browser releases the lock when the app is hidden.
    document.addEventListener('visibilitychange', request)
    void request()
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', request)
      void lock?.release().catch(() => {})
    }
  }, [isActive])
}
