import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import CloseIcon from '@mui/icons-material/Close'
import Alert from '@mui/material/Alert'
import Container from '@mui/material/Container'
import Snackbar from '@mui/material/Snackbar'
import { useState } from 'react'
import { AboutScreen } from './about/AboutScreen.tsx'
import { AppMenu } from './components/AppMenu.tsx'
import { TopBar } from './components/TopBar.tsx'
import { deleteRoutine, getRoutine, moveRoutine } from './db/routines.ts'
import { discardWorkout, getPendingWorkout } from './db/workouts.ts'
import { TranslatableError } from './languages/TranslatableError.ts'
import { useLanguage, type TextKey } from './languages/language.ts'
import { ARCHIVE_LIST, DEFAULT_LIST, type Routine } from './routines/routine.ts'
import { RoutineEditor } from './routines/RoutineEditor.tsx'
import { RoutineList } from './routines/RoutineList.tsx'
import { WorkoutPlayer, type PlayerSource } from './routines/player/WorkoutPlayer.tsx'
import { unlockSound } from './routines/player/signal.ts'
import { ResumeDialog, type PendingRun } from './routines/player/ResumeDialog.tsx'
import type { Workout } from './routines/workout.ts'
import { WorkoutHistory } from './routines/WorkoutHistory.tsx'
import { changeSetting } from './settings/settings.ts'
import { SettingsScreen } from './settings/SettingsScreen.tsx'
import { DarkScreen } from './theme/DarkScreen.tsx'

type Screen =
  | { name: 'list' }
  | { name: 'settings' }
  | { name: 'about' }
  /** Without a routine it creates a new one. */
  | { name: 'editor'; routine: Routine | null; startWithJson?: boolean }
  | { name: 'history'; routine: Routine }
  | { name: 'player'; source: PlayerSource }

/** activeWorkout: routine that was on screen when the app closed. */
function App({ activeWorkout }: { activeWorkout?: Workout }) {
  const { t } = useLanguage()
  const [screen, setScreen] = useState<Screen>(() =>
    activeWorkout ? { name: 'player', source: { resumed: activeWorkout } } : { name: 'list' },
  )
  const [error, setError] = useState<TextKey | null>(null)
  // Kept after closing, so the text does not vanish during the closing animation.
  const [pending, setPending] = useState<PendingRun | null>(null)
  const [isChoosing, setIsChoosing] = useState(false)

  async function run(action: () => Promise<void>, fallback: TextKey) {
    try {
      await action()
      setError(null)
    } catch (e) {
      setError(e instanceof TranslatableError ? e.key : fallback)
    }
  }

  function openRoutine(id: string, toScreen: (routine: Routine) => Screen) {
    void run(async () => setScreen(toScreen(await getRoutine(id))), 'error.loadFailed')
  }

  const showList = () => setScreen({ name: 'list' })
  const play = (source: PlayerSource) => setScreen({ name: 'player', source })

  function handleStart(id: string) {
    // Here, while handling the tap: later the browser would not allow it.
    unlockSound()
    void run(async () => {
      const routine = await getRoutine(id)
      const workout = await getPendingWorkout(id)
      if (!workout) return play({ routine })
      setPending({ routine, workout })
      setIsChoosing(true)
    }, 'error.loadFailed')
  }

  function handleResume({ workout }: PendingRun) {
    setIsChoosing(false)
    play({ resumed: workout })
  }

  function handleRestart({ routine, workout }: PendingRun) {
    setIsChoosing(false)
    void run(async () => {
      await discardWorkout(workout)
      play({ routine })
    }, 'error.saveFailed')
  }

  // While a routine runs there is nothing else on screen.
  if (screen.name === 'player') {
    return (
      <DarkScreen>
        <WorkoutPlayer source={screen.source} onClose={showList} />
      </DarkScreen>
    )
  }

  function getTopBar(current: Exclude<Screen, { name: 'player' }>) {
    switch (current.name) {
      case 'list':
        return { title: t('routines.title') }
      case 'settings':
        return {
          title: t('settings.title'),
          leave: { label: t('settings.back'), icon: <ArrowBackIcon />, onClick: showList },
        }
      case 'about':
        return {
          title: t('about.title'),
          leave: { label: t('about.back'), icon: <ArrowBackIcon />, onClick: showList },
        }
      case 'editor':
        return {
          title: t(current.routine ? 'routine.editTitle' : 'routine.newTitle'),
          leave: { label: t('routine.cancel'), icon: <CloseIcon />, onClick: showList },
        }
      case 'history':
        return {
          title: t('workout.title', { name: current.routine.name }),
          leave: { label: t('workout.close'), icon: <ArrowBackIcon />, onClick: showList },
        }
    }
  }

  return (
    <>
      <TopBar
        {...getTopBar(screen)}
        actions={
          // Only on the list: leaving the editor from the menu would lose its changes.
          screen.name === 'list' && (
            <AppMenu
              onSettings={() => setScreen({ name: 'settings' })}
              onAbout={() => setScreen({ name: 'about' })}
            />
          )
        }
      />
      <Container
        component="main"
        disableGutters
        maxWidth="md"
        sx={{
          pt: 1,
          pb: 'calc(env(safe-area-inset-bottom) + 16px)',
          pl: 'calc(env(safe-area-inset-left) + 16px)',
          pr: 'calc(env(safe-area-inset-right) + 16px)',
        }}
      >
        {screen.name === 'list' && (
          <RoutineList
            onCreate={() => setScreen({ name: 'editor', routine: null })}
            onStart={handleStart}
            onHistory={(id) => openRoutine(id, (routine) => ({ name: 'history', routine }))}
            onEdit={(id) => openRoutine(id, (routine) => ({ name: 'editor', routine }))}
            onDelete={(id) => run(() => deleteRoutine(id), 'error.deleteFailed')}
            onArchive={(id) => run(() => moveRoutine(id, ARCHIVE_LIST), 'error.saveFailed')}
            onUnarchive={(id) => run(() => moveRoutine(id, DEFAULT_LIST), 'error.saveFailed')}
          />
        )}
        {screen.name === 'settings' && (
          <SettingsScreen
            onChange={(name, value) =>
              void run(() => changeSetting(name, value), 'error.saveFailed')
            }
          />
        )}
        {screen.name === 'about' && <AboutScreen />}
        {screen.name === 'editor' && (
          <RoutineEditor
            routine={screen.routine}
            startWithJson={screen.startWithJson}
            onClose={showList}
          />
        )}
        {screen.name === 'history' && <WorkoutHistory routine={screen.routine} />}
      </Container>
      <ResumeDialog
        open={isChoosing}
        pending={pending}
        onResume={handleResume}
        onRestart={handleRestart}
        onClose={() => setIsChoosing(false)}
      />
      <Snackbar
        open={error !== null}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        // Above the main button of the list.
        sx={{ bottom: 'calc(env(safe-area-inset-bottom) + 88px)' }}
      >
        <Alert severity="error">{error && t(error)}</Alert>
      </Snackbar>
    </>
  )
}

export default App
