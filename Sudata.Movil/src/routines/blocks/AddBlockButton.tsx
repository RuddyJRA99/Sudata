import AddIcon from '@mui/icons-material/Add'
import Button from '@mui/material/Button'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useState } from 'react'
import { useLanguage } from '../../languages/language.ts'
import type { BlockType } from '../blockTree.ts'
import { APPEARANCE, BLOCK_TYPES } from './appearance.ts'
import { BlockIcon } from './BlockIcon.tsx'

interface Props {
  label: string
  onAdd: (type: BlockType) => void
}

export function AddBlockButton({ label, onAdd }: Props) {
  const { t } = useLanguage()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  function handleAdd(type: BlockType) {
    setAnchor(null)
    onAdd(type)
  }

  return (
    <>
      <Button
        variant="outlined"
        fullWidth
        startIcon={<AddIcon />}
        aria-haspopup="menu"
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{ borderStyle: 'dashed' }}
      >
        {label}
      </Button>
      <Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        {BLOCK_TYPES.map((type) => (
          <MenuItem key={type} onClick={() => handleAdd(type)}>
            <ListItemIcon sx={{ mr: 1.5 }}>
              <BlockIcon type={type} />
            </ListItemIcon>
            <ListItemText>{t(APPEARANCE[type].name)}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
