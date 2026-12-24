// Tells the user that a time ended, for when they are not looking at the screen.

/** Milliseconds: three pulses with a pause between them. */
const VIBRATION = [200, 100, 200, 100, 200]
/** Seconds after which each beep starts, matching the vibration. */
const BEEP_STARTS = [0, 0.3, 0.6]
const BEEP_SECONDS = 0.2
const BEEP_HZ = 880

let context: AudioContext | undefined

/**
 * Browsers only allow sound after the user touches the app, so call it from a
 * click handler. Calling it again recovers the sound if the system stopped it.
 */
export function unlockSound(): void {
  try {
    context ??= new AudioContext()
    void context.resume().catch(() => {})
  } catch {
    // No audio: the vibration and the screen remain.
  }
}

function beep(audio: AudioContext, start: number) {
  const oscillator = audio.createOscillator()
  const volume = audio.createGain()
  oscillator.frequency.value = BEEP_HZ
  // Fading in and out avoids clicks.
  volume.gain.setValueAtTime(0, start)
  volume.gain.linearRampToValueAtTime(1, start + 0.01)
  volume.gain.setValueAtTime(1, start + BEEP_SECONDS - 0.05)
  volume.gain.linearRampToValueAtTime(0, start + BEEP_SECONDS)
  oscillator.connect(volume).connect(audio.destination)
  oscillator.start(start)
  oscillator.stop(start + BEEP_SECONDS)
}

/** Beeps and vibrates where the phone allows it (iPhones cannot vibrate from a web app). */
export function signalTimeUp(): void {
  navigator.vibrate?.(VIBRATION)
  // A stopped context would keep the beeps and play them later, out of time.
  if (context?.state !== 'running') return
  const now = context.currentTime
  for (const start of BEEP_STARTS) beep(context, now + start)
}
