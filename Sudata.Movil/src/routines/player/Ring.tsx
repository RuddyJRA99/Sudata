import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import type { ReactNode } from 'react'
import { LANDSCAPE, LANDSCAPE_RING_SIZE } from './layout.ts'

/** Thickness of the ring, relative to the 44 units of CircularProgress. */
const THICKNESS = 1.6

interface Props {
  /** From 0 to 100. */
  value: number
  /** Palette path, such as event.repts.main */
  color: string
  children: ReactNode
}

/** Circle with the progress around its content. Texts inside can be sized in cqi. */
export function Ring({ value, color, children }: Props) {
  const circle = {
    position: 'absolute',
    inset: 0,
    '& circle': { strokeLinecap: 'round' },
  } as const

  return (
    <Box
      sx={{
        position: 'relative',
        flexShrink: 0,
        width: 'min(80vw, 42dvh, 360px)',
        aspectRatio: '1',
        containerType: 'inline-size',
        [LANDSCAPE]: { width: LANDSCAPE_RING_SIZE },
      }}
    >
      <CircularProgress
        aria-hidden
        variant="determinate"
        value={100}
        size="100%"
        thickness={THICKNESS}
        sx={{ ...circle, color: 'roles.surfaceContainerHighest' }}
      />
      <CircularProgress
        aria-hidden
        variant="determinate"
        value={value}
        size="100%"
        thickness={THICKNESS}
        sx={{ ...circle, color }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '3cqi',
          textAlign: 'center',
        }}
      >
        {children}
      </Box>
    </Box>
  )
}
