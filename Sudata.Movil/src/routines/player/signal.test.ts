import { afterAll, beforeEach, expect, it, vi } from 'vitest'
import { signalTimeUp, unlockSound } from './signal.ts'

const vibrate = vi.fn()
const starts: number[] = []
let state = 'running'

class FakeAudioContext {
  currentTime = 10
  destination = {}
  get state() {
    return state
  }
  resume = () => Promise.resolve()
  createOscillator = () => ({
    frequency: { value: 0 },
    connect: (node: { connect: () => void }) => node,
    start: (time: number) => starts.push(time),
    stop: () => {},
  })
  createGain = () => ({
    gain: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {} },
    connect: () => {},
  })
}

vi.stubGlobal('navigator', { vibrate })
vi.stubGlobal('AudioContext', FakeAudioContext)
beforeEach(() => {
  vibrate.mockClear()
})
afterAll(() => {
  vi.unstubAllGlobals()
})

// The order matters: the sound stays unlocked once a test unlocks it.
it('only vibrates before the user touches the app', () => {
  signalTimeUp()
  expect(vibrate).toHaveBeenCalledTimes(1)
  expect(starts).toEqual([])
})

it('beeps three times and vibrates once unlocked', () => {
  unlockSound()
  signalTimeUp()
  expect(vibrate).toHaveBeenCalledTimes(1)
  expect(starts).toEqual([10, 10.3, 10.6])
})

it('does not keep beeps for later while the sound is stopped', () => {
  state = 'suspended'
  signalTimeUp()
  expect(starts).toHaveLength(3)
})
