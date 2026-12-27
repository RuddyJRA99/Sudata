import { createTheme, type ThemeOptions } from '@mui/material/styles'
import type { IntensityLevel, RoutineEvent } from '../routines/routine.ts'
import { createColorRoles, type ColorRoles } from './colorRoles.ts'

// Material UI implements Material 2 by default. This theme gives its components the
// colors, shapes, type scale and sizes of Material 3 (https://m3.material.io).

/** Color of an event while it is performed, and of the text on top of it. */
type EventColors = Record<RoutineEvent['type'], { main: string; onMain: string }>

declare module '@mui/material/styles' {
  interface Palette {
    event: EventColors
    roles: ColorRoles
    intensity: Record<IntensityLevel, string>
  }
  interface PaletteOptions {
    event: EventColors
    roles: ColorRoles
    intensity: Record<IntensityLevel, string>
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides {
    tonal: true
  }
}

/** Minimum size of anything that can be touched, in px. */
const TOUCH_TARGET = 48
const FULL_RADIUS = 999

/** Height of the top bar of the main screen, in px, without the safe area. */
export const MAIN_BAR_HEIGHT = 48

/** Title of the routines screen. The font has a single weight: the browser makes it bold. */
export const DISPLAY_FONT = {
  fontFamily: '"Shrikhand", "Roboto Variable", Roboto, system-ui, sans-serif',
  fontWeight: 700,
}

// Green, yellow and red have a meaning of their own, so they do not come from the brand color.
const LIGHT_INTENSITY = { low: '#2e9e4f', medium: '#f2b600', high: '#d93025' }
const DARK_INTENSITY = { low: '#5bd778', medium: '#ffd54a', high: '#ff6659' }

// Purple for reps, yellow for countdowns and light blue for rests.
const LIGHT_EVENT: EventColors = {
  repts: { main: '#7c3aed', onMain: '#ffffff' },
  countdown: { main: '#f2b600', onMain: '#231b00' },
  rest: { main: '#4fb3e8', onMain: '#00263a' },
}
const DARK_EVENT: EventColors = {
  repts: { main: '#c4b5fd', onMain: '#2e1065' },
  countdown: { main: '#ffd54a', onMain: '#231b00' },
  rest: { main: '#8ed8fb', onMain: '#00263a' },
}

function createPalette(isDark: boolean) {
  const roles = createColorRoles(isDark)
  return {
    roles,
    intensity: isDark ? DARK_INTENSITY : LIGHT_INTENSITY,
    event: isDark ? DARK_EVENT : LIGHT_EVENT,
    primary: { main: roles.primary, contrastText: roles.onPrimary },
    secondary: { main: roles.secondary, contrastText: roles.onSecondary },
    error: { main: roles.error, contrastText: roles.onError },
    background: { default: roles.surface, paper: roles.surfaceContainerLow },
    text: { primary: roles.onSurface, secondary: roles.onSurfaceVariant },
    divider: roles.outlineVariant,
  }
}

/** Everything but the colors. */
const OPTIONS: ThemeOptions = {
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: '"Roboto Variable", Roboto, system-ui, sans-serif',
    h1: { fontSize: '1.375rem', lineHeight: 1.75 / 1.375, fontWeight: 400 },
    h2: { fontSize: '1.375rem', lineHeight: 1.75 / 1.375, fontWeight: 400 },
    h3: { fontSize: '1rem', lineHeight: 1.5, fontWeight: 500, letterSpacing: '0.009em' },
    body1: { fontSize: '1rem', lineHeight: 1.5, letterSpacing: '0.03em' },
    body2: { fontSize: '0.875rem', lineHeight: 1.25 / 0.875, letterSpacing: '0.018em' },
    caption: { fontSize: '0.75rem', lineHeight: 1 / 0.75, letterSpacing: '0.033em' },
    button: {
      fontSize: '0.875rem',
      lineHeight: 1.25 / 0.875,
      fontWeight: 500,
      letterSpacing: '0.007em',
      textTransform: 'none',
    },
  },
  components: {
    MuiPaper: {
      // Material 3 shows elevation with surface colors, not with a white overlay.
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ theme }) => ({
          minHeight: TOUCH_TARGET,
          paddingInline: 24,
          borderRadius: FULL_RADIUS,
          variants: [
            {
              props: { variant: 'tonal' },
              style: {
                color: (theme.vars ?? theme).palette.roles.onSecondaryContainer,
                backgroundColor: (theme.vars ?? theme).palette.roles.secondaryContainer,
              },
            },
            { props: { variant: 'text' }, style: { paddingInline: 16 } },
          ],
        }),
        outlined: ({ theme }) => ({ borderColor: (theme.vars ?? theme).palette.roles.outline }),
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          width: TOUCH_TARGET,
          height: TOUCH_TARGET,
          color: (theme.vars ?? theme).palette.roles.onSurfaceVariant,
        }),
      },
    },
    MuiFab: {
      styleOverrides: {
        root: ({ theme }) => ({
          height: 56,
          paddingInline: 20,
          gap: 12,
          borderRadius: 16,
          fontSize: '1rem',
          color: (theme.vars ?? theme).palette.roles.onPrimaryContainer,
          backgroundColor: (theme.vars ?? theme).palette.roles.primaryContainer,
          '&:hover': { backgroundColor: (theme.vars ?? theme).palette.roles.primaryContainer },
        }),
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: 12 } },
    },
    MuiChip: {
      styleOverrides: { root: { borderRadius: 8, fontWeight: 500 } },
    },
    MuiDialog: {
      styleOverrides: {
        paper: ({ theme }) => ({
          borderRadius: 28,
          backgroundColor: (theme.vars ?? theme).palette.roles.surfaceContainerHigh,
        }),
      },
    },
    MuiDialogActions: {
      styleOverrides: { root: { padding: '0 24px 24px' } },
    },
    MuiMenu: {
      styleOverrides: {
        paper: ({ theme }) => ({
          backgroundColor: (theme.vars ?? theme).palette.roles.surfaceContainer,
        }),
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: ({ theme }) => ({
          minHeight: TOUCH_TARGET,
          // MUI lets them shrink on wide screens, a phone in landscape included.
          [theme.breakpoints.up('sm')]: { minHeight: TOUCH_TARGET },
        }),
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        notchedOutline: ({ theme }) => ({ borderColor: (theme.vars ?? theme).palette.roles.outline }),
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderBottom: `1px solid ${(theme.vars ?? theme).palette.roles.outlineVariant}`,
        }),
      },
    },
    MuiTab: {
      styleOverrides: {
        root: ({ theme }) => ({
          minWidth: 0,
          minHeight: TOUCH_TARGET,
          paddingInline: 4,
          '&.Mui-selected': { color: (theme.vars ?? theme).palette.roles.onSurface },
        }),
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: { root: { gap: 8 } },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          minHeight: TOUCH_TARGET,
          color: (theme.vars ?? theme).palette.roles.onSurfaceVariant,
          // The group joins its buttons; here each one keeps its own outline.
          '&&': {
            margin: 0,
            borderRadius: FULL_RADIUS,
            border: `1px solid ${(theme.vars ?? theme).palette.roles.outline}`,
          },
          '&&.Mui-selected, &&.Mui-selected:hover': {
            color: (theme.vars ?? theme).palette.roles.onSecondaryContainer,
            backgroundColor: (theme.vars ?? theme).palette.roles.secondaryContainer,
            borderColor: (theme.vars ?? theme).palette.roles.secondaryContainer,
          },
        }),
      },
    },
    MuiAccordion: {
      defaultProps: { elevation: 0, disableGutters: true },
      styleOverrides: {
        root: {
          overflow: 'hidden',
          '&&': { borderRadius: 12 },
          '&::before': { display: 'none' },
        },
      },
    },
    MuiAccordionSummary: {
      styleOverrides: { root: { minHeight: 56 } },
    },
    MuiAlert: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 12,
          color: (theme.vars ?? theme).palette.roles.onErrorContainer,
          backgroundColor: (theme.vars ?? theme).palette.roles.errorContainer,
        }),
        icon: { '&&': { color: 'inherit' } },
      },
    },
  },
}

export const theme = createTheme({
  // Follows the light or dark mode of the phone.
  cssVariables: true,
  colorSchemes: {
    light: { palette: createPalette(false) },
    dark: { palette: createPalette(true) },
  },
  ...OPTIONS,
})

/**
 * For what is dark whatever the mode of the phone. Its background is pure black,
 * which leaves the pixels of an OLED screen off.
 */
const darkPalette = createPalette(true)
export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    ...darkPalette,
    background: { ...darkPalette.background, default: '#000000' },
  },
  ...OPTIONS,
})
