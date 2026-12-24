import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import MoveInIcon from '@mui/icons-material/SubdirectoryArrowRight'
import MoveOutIcon from '@mui/icons-material/SubdirectoryArrowLeft'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useState, type ReactNode } from 'react'
import { useLanguage } from '../../languages/language.ts'
import {
  duplicateBlock,
  getBlock,
  moveBlock,
  moveIntoPrevious,
  moveOut,
  type BlockPath,
} from '../blockTree.ts'
import type { RoutineBlock } from '../routine.ts'

interface Props {
  /** Name of the block, to tell its button apart from the others. */
  name: string
  blocks: RoutineBlock[]
  path: BlockPath
  onChange: (blocks: RoutineBlock[]) => void
  onDelete: () => void
}

/** Actions to move, copy and delete a block: they work the same with a finger or a keyboard. */
export function BlockMenu({ name, blocks, path, onChange, onDelete }: Props) {
  const { t } = useLanguage()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const parent = path.slice(0, -1)
  const index = path[path.length - 1]
  const hasNext = getBlock(blocks, [...parent, index + 1]) !== undefined
  const isAfterRepeat = getBlock(blocks, [...parent, index - 1])?.type === 'repeat'

  function item(label: string, icon: ReactNode, action: () => void, disabled = false) {
    return (
      <MenuItem
        disabled={disabled}
        onClick={() => {
          setAnchor(null)
          action()
        }}
      >
        <ListItemIcon>{icon}</ListItemIcon>
        <ListItemText>{label}</ListItemText>
      </MenuItem>
    )
  }

  return (
    <>
      <IconButton
        aria-label={t('blocks.options', { name })}
        aria-haspopup="menu"
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        {item(
          t('blocks.moveUp'),
          <ArrowUpwardIcon />,
          () => onChange(moveBlock(blocks, path, -1)),
          index === 0,
        )}
        {item(
          t('blocks.moveDown'),
          <ArrowDownwardIcon />,
          () => onChange(moveBlock(blocks, path, 1)),
          !hasNext,
        )}
        {isAfterRepeat &&
          item(t('blocks.moveIn'), <MoveInIcon />, () => onChange(moveIntoPrevious(blocks, path)))}
        {path.length > 1 &&
          item(t('blocks.moveOut'), <MoveOutIcon />, () => onChange(moveOut(blocks, path)))}
        {item(t('blocks.duplicate'), <ContentCopyIcon />, () =>
          onChange(duplicateBlock(blocks, path)),
        )}
        {item(t('blocks.delete'), <DeleteIcon />, onDelete)}
      </Menu>
    </>
  )
}
