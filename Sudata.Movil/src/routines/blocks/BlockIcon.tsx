import Box from '@mui/material/Box'
import type { BlockType } from '../blockTree.ts'
import { APPEARANCE } from './appearance.ts'

/** Icon of a type of block inside a circle of its color. */
export function BlockIcon({ type }: { type: BlockType }) {
  const { icon: Icon, color, onColor } = APPEARANCE[type]
  return (
    <Box
      aria-hidden
      sx={{
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
        width: 36,
        height: 36,
        borderRadius: '50%',
        bgcolor: color,
        color: onColor,
      }}
    >
      <Icon fontSize="small" />
    </Box>
  )
}
