import BedtimeIcon from '@mui/icons-material/BedtimeOutlined'
import RepeatIcon from '@mui/icons-material/Repeat'
import ReptsIcon from '@mui/icons-material/SportsGymnastics'
import TimerIcon from '@mui/icons-material/TimerOutlined'
import type { TextKey } from '../../languages/language.ts'
import type { BlockType } from '../blockTree.ts'

/** How each type of block is shown; events use the same color as when performed. */
export const APPEARANCE: Record<
  BlockType,
  { name: TextKey; icon: typeof TimerIcon; color: string; onColor: string }
> = {
  repts: {
    name: 'blocks.repts',
    icon: ReptsIcon,
    color: 'event.repts.main',
    onColor: 'event.repts.onMain',
  },
  countdown: {
    name: 'blocks.countdown',
    icon: TimerIcon,
    color: 'event.countdown.main',
    onColor: 'event.countdown.onMain',
  },
  rest: {
    name: 'player.rest',
    icon: BedtimeIcon,
    color: 'event.rest.main',
    onColor: 'event.rest.onMain',
  },
  repeat: { name: 'blocks.repeat', icon: RepeatIcon, color: 'primary.main', onColor: 'roles.onPrimary' },
}

export const BLOCK_TYPES: BlockType[] = ['repts', 'countdown', 'rest', 'repeat']
