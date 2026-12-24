import CssBaseline from '@mui/material/CssBaseline'
import GlobalStyles from '@mui/material/GlobalStyles'
import { ThemeProvider } from '@mui/material/styles'
import { useEffect, type ReactNode } from 'react'
import { darkTheme } from './theme.ts'

/** Shows the whole app dark while mounted, whatever the mode of the phone. */
export function DarkScreen({ children }: { children: ReactNode }) {
  // The status bar of the phone takes its color from these tags.
  useEffect(() => {
    const tags = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')]
    const colors = tags.map((tag) => tag.content)
    tags.forEach((tag) => (tag.content = darkTheme.palette.background.default))
    return () => tags.forEach((tag, index) => (tag.content = colors[index]))
  }, [])

  return (
    // A function, so nothing of the theme that follows the phone is inherited.
    <ThemeProvider theme={() => darkTheme}>
      <CssBaseline />
      <GlobalStyles styles={{ ':root': { colorScheme: 'dark' } }} />
      {children}
    </ThemeProvider>
  )
}
