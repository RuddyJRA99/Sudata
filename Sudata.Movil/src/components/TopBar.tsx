import AppBar from '@mui/material/AppBar'
import IconButton from '@mui/material/IconButton'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import useScrollTrigger from '@mui/material/useScrollTrigger'
import type { SxProps, Theme } from '@mui/material/styles'
import type { ReactNode } from 'react'
import { DISPLAY_FONT, MAIN_BAR_HEIGHT } from '../theme/theme.ts'

interface Props {
  title: string
  /** Look of the main screen: display font, less height and a blurred background that fades out. */
  isMain?: boolean
  /** Button that leaves the screen; the main screen has none. */
  leave?: { label: string; icon: ReactNode; onClick: () => void }
  actions: ReactNode
}

/** How far the background goes on below the bar: behind the tabs of the lists and their margin. */
const BACKGROUND_OVERFLOW = 56
/** Last part of the background, where it fades out. */
const FADE_HEIGHT = 24
const FADE_MASK = `linear-gradient(#000 calc(100% - ${FADE_HEIGHT}px), transparent)`

const getFadingBackground = (rgb: string) =>
  `linear-gradient(rgb(${rgb} / 0.9), rgb(${rgb} / 0.75))`

const MAIN_STYLES: SxProps<Theme> = (theme) => ({
  pt: 'env(safe-area-inset-top)',
  '&::before': {
    content: '""',
    position: 'absolute',
    zIndex: -1,
    inset: 0,
    bottom: -BACKGROUND_OVERFLOW,
    pointerEvents: 'none',
    background: getFadingBackground('255 255 255'),
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    // Fades the blur too, which a transparent color alone would cut off sharply.
    maskImage: FADE_MASK,
    WebkitMaskImage: FADE_MASK,
  },
  // White would hide the light text of the dark mode: its surface color instead.
  ...theme.applyStyles('dark', {
    '&::before': { background: getFadingBackground('17 20 24') },
  }),
})

export function TopBar({ title, isMain, leave, actions }: Props) {
  const isScrolled = useScrollTrigger({ disableHysteresis: true, threshold: 0 })

  return (
    <AppBar
      position="sticky"
      color="transparent"
      elevation={0}
      sx={
        isMain
          ? MAIN_STYLES
          : {
              // Avoids the notch in standalone mode.
              pt: 'env(safe-area-inset-top)',
              bgcolor: isScrolled ? 'roles.surfaceContainer' : 'roles.surface',
            }
      }
    >
      <Toolbar
        disableGutters
        sx={{
          gap: 0.5,
          ...(isMain ? { minHeight: { xs: MAIN_BAR_HEIGHT, sm: MAIN_BAR_HEIGHT } } : { py: 0.5 }),
          pl: `calc(env(safe-area-inset-left) + ${leave ? 4 : 16}px)`,
          pr: 'calc(env(safe-area-inset-right) + 4px)',
        }}
      >
        {leave && (
          <IconButton aria-label={leave.label} onClick={leave.onClick}>
            {leave.icon}
          </IconButton>
        )}
        <Typography
          variant="h1"
          sx={{
            // The slanted letters start a little to the left of the text: the space keeps them whole.
            ...(isMain && { ...DISPLAY_FONT, pl: 0.5, ml: -0.5 }),
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            overflowWrap: 'anywhere',
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            WebkitLineClamp: 2,
          }}
        >
          {title}
        </Typography>
        {actions}
      </Toolbar>
    </AppBar>
  )
}
