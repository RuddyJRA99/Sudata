import AppBar from '@mui/material/AppBar'
import IconButton from '@mui/material/IconButton'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import useScrollTrigger from '@mui/material/useScrollTrigger'
import type { ReactNode } from 'react'
import { DISPLAY_FONT } from '../theme/theme.ts'

interface Props {
  title: string
  /** Writes the title in the display font. */
  hasDisplayTitle?: boolean
  /** Button that leaves the screen; the main screen has none. */
  leave?: { label: string; icon: ReactNode; onClick: () => void }
  actions: ReactNode
}

export function TopBar({ title, hasDisplayTitle, leave, actions }: Props) {
  const isScrolled = useScrollTrigger({ disableHysteresis: true, threshold: 0 })

  return (
    <AppBar
      position="sticky"
      color="transparent"
      elevation={0}
      sx={{
        // Avoids the notch in standalone mode.
        pt: 'env(safe-area-inset-top)',
        bgcolor: isScrolled ? 'roles.surfaceContainer' : 'roles.surface',
      }}
    >
      <Toolbar
        disableGutters
        sx={{
          gap: 0.5,
          py: 0.5,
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
            ...(hasDisplayTitle && { ...DISPLAY_FONT, pl: 0.5, ml: -0.5 }),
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
