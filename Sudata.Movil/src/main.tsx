import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/roboto/wght.css'
import App from './App.tsx'
import { requestPersistence } from './db/persistence.ts'
import { getActiveWorkout } from './db/workouts.ts'
import { initLanguage } from './languages/language.ts'
import { getSettings, initSettings } from './settings/settings.ts'
import { theme } from './theme/theme.ts'

void requestPersistence()
// Read before the first render: the language is one of them.
await initSettings().catch((error: unknown) => console.error(error))
await initLanguage(getSettings().language)
// Read before the first render: a routine in progress opens directly.
const activeWorkout = await getActiveWorkout().catch((error: unknown) => {
  console.error(error)
  return undefined
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      <App activeWorkout={activeWorkout} />
    </ThemeProvider>
  </StrictMode>,
)
