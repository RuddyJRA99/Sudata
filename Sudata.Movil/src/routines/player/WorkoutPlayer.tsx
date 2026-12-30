import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useEffect, useEffectEvent, useState } from 'react'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { saveWorkout } from '../../db/workouts.ts'
import { useLanguage } from '../../languages/language.ts'
import { useSettings } from '../../settings/settings.ts'
import {
  completeStep,
  getRemainingMs,
  leaveWorkout,
  resumeWorkout,
  skipStep,
  startWorkout,
  togglePause,
} from './engine.ts'
import type { Routine } from '../routine.ts'
import type { Workout } from '../workout.ts'
import { AchievedDrawer } from './AchievedDrawer.tsx'
import { EventView } from './EventView.tsx'
import { FinishedView } from './FinishedView.tsx'
import { shouldKeepScreenOn } from './keepScreenOn.ts'
import { SCREEN } from './layout.ts'
import { signalTimeUp, unlockSound } from './signal.ts'
import { useWakeLock } from './useWakeLock.ts'

const COUNT_IN_SECONDS = 3
const TICK_MS = 200

export type PlayerSource =
  /** Starts it from the beginning, after a count-in. */
  | { routine: Routine }
  /** Continues an unfinished run: after a count-in only if the user had left it. */
  | { resumed: Workout }

/** Performs a routine. It takes the whole screen; leaving it keeps the point reached. */
export function WorkoutPlayer({ source, onClose }: { source: PlayerSource; onClose: () => void }) {
  const { t } = useLanguage()
  const { keepScreenOn } = useSettings()
  // null during the count-in.
  const [workout, setWorkout] = useState(() =>
    'resumed' in source && source.resumed.session?.leftAt === undefined ? source.resumed : null,
  )
  const [countIn, setCountIn] = useState(COUNT_IN_SECONDS)
  const [now, setNow] = useState(() => Date.now())
  const [hasSaveError, setHasSaveError] = useState(false)
  const [isAsking, setIsAsking] = useState(false)
  const [achieved, setAchieved] = useState(0)
  const [isLeaving, setIsLeaving] = useState(false)
  // The countdown stops while asking, and goes on if the user stays.
  const [wasTiming, setWasTiming] = useState(false)

  const session = workout?.session
  const step = session?.steps[session.stepIndex]
  const isFinished = workout !== null && !session
  const isTiming = !!session?.timer && 'endsAt' in session.timer

  // Saved on every change, so that nothing is lost if the phone closes the app.
  function apply(changed: Workout) {
    setNow(Date.now())
    setWorkout(changed)
    saveWorkout(changed).then(
      () => setHasSaveError(false),
      (error: unknown) => {
        console.error(error)
        setHasSaveError(true)
      },
    )
  }

  const begin = useEffectEvent(() => {
    signalTimeUp()
    apply(
      'routine' in source
        ? startWorkout(source.routine, Date.now())
        : resumeWorkout(source.resumed, Date.now()),
    )
  })

  useEffect(() => {
    if (workout) return
    const timeout = setTimeout(() => {
      if (countIn > 1) setCountIn(countIn - 1)
      else begin()
    }, 1000)
    return () => clearTimeout(timeout)
  }, [workout, countIn])

  const tick = useEffectEvent(() => {
    if (!workout?.session) return
    const time = Date.now()
    setNow(time)
    if (getRemainingMs(workout.session, time) > 0) return
    signalTimeUp()
    apply(completeStep(workout, time))
  })

  useEffect(() => {
    if (!isTiming) return
    const interval = setInterval(tick, TICK_MS)
    return () => clearInterval(interval)
  }, [isTiming])

  useWakeLock(shouldKeepScreenOn(keepScreenOn, workout))

  // When the app reopens into a routine there was no touch yet to allow the sound,
  // and the system may stop it while the app is hidden.
  useEffect(() => {
    window.addEventListener('click', unlockSound, true)
    document.addEventListener('visibilitychange', unlockSound)
    return () => {
      window.removeEventListener('click', unlockSound, true)
      document.removeEventListener('visibilitychange', unlockSound)
    }
  }, [])

  // The browser asks before closing or reloading.
  useEffect(() => {
    if (isFinished) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isFinished])

  if (!workout) {
    return (
      <Box
        sx={{
          ...SCREEN,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography variant="h2" component="p">
          {t('player.getReady')}
        </Typography>
        <Typography
          component="p"
          aria-live="assertive"
          sx={{ fontSize: 'min(50vw, 50dvh)', lineHeight: 1.1, fontWeight: 300 }}
        >
          {countIn}
        </Typography>
      </Box>
    )
  }

  if (!session || !step) {
    return <FinishedView workout={workout} hasSaveError={hasSaveError} onClose={onClose} />
  }

  function handleNext() {
    if (step?.event.type !== 'repts') return
    setAchieved(step.event.minAmount)
    setIsAsking(true)
  }

  function handleSaveReps() {
    // A second tap while the panel closes must not complete the next event.
    if (!isAsking || !workout) return
    setIsAsking(false)
    apply(completeStep(workout, Date.now(), achieved))
  }

  function askToLeave() {
    if (!workout) return
    setWasTiming(isTiming)
    if (isTiming) apply(togglePause(workout, Date.now()))
    setIsLeaving(true)
  }

  function handleStay() {
    if (!isLeaving || !workout) return
    setIsLeaving(false)
    if (wasTiming) apply(togglePause(workout, Date.now()))
  }

  async function handleLeave() {
    if (!isLeaving || !workout) return
    setIsLeaving(false)
    try {
      // Leaves only once saved, or the point reached would be lost.
      await saveWorkout(leaveWorkout(workout, Date.now()))
      onClose()
    } catch (error) {
      console.error(error)
      setHasSaveError(true)
    }
  }

  return (
    <>
      <EventView
        step={step}
        nextStep={session.steps[session.stepIndex + 1]}
        remainingMs={getRemainingMs(session, now)}
        isPaused={!!session.timer && !isTiming}
        hasSaveError={hasSaveError}
        onLeave={askToLeave}
        onNext={handleNext}
        onTogglePause={() => apply(togglePause(workout, Date.now()))}
        onSkip={() => apply(skipStep(workout, Date.now()))}
      />
      <AchievedDrawer
        open={isAsking}
        value={achieved}
        onChange={setAchieved}
        onSave={handleSaveReps}
        onClose={() => setIsAsking(false)}
      />
      <ConfirmDialog
        open={isLeaving}
        title={t('player.leaveTitle')}
        message={t('player.leaveMessage')}
        confirmLabel={t('player.leaveConfirm')}
        destructive={false}
        onConfirm={() => void handleLeave()}
        onClose={handleStay}
      />
    </>
  )
}
