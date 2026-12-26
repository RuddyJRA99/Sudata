import ArchiveIcon from '@mui/icons-material/ArchiveOutlined'
import DeleteIcon from '@mui/icons-material/DeleteOutlined'
import EditIcon from '@mui/icons-material/EditOutlined'
import HistoryIcon from '@mui/icons-material/History'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useState } from 'react'
import { useLanguage } from '../../languages/language.ts'

interface Props {
  /** Name of the routine, to tell the buttons of the cards apart. */
  name: string
  onHistory: () => void
  onEdit?: () => void
  /** Without it, the menu does not offer to archive. */
  onArchive?: () => void
  onDelete: () => void
}

/** Options of a routine. New ones are added here: the card has no room for more buttons. */
export function RoutineMenu({ name, onHistory, onEdit, onArchive, onDelete }: Props) {
  const { t } = useLanguage()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  function handleSelect(action: () => void) {
    setAnchor(null)
    action()
  }

  return (
    <>
      <IconButton
        aria-label={t('routines.optionsRoutine', { name })}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={(e) => setAnchor(e.currentTarget)}
        // Lines up with the title without making its row taller.
        sx={{ flexShrink: 0, mt: -1, mr: -1 }}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem onClick={() => handleSelect(onHistory)}>
          <ListItemIcon>
            <HistoryIcon />
          </ListItemIcon>
          <ListItemText>{t('routines.history')}</ListItemText>
        </MenuItem>
        {
          onEdit && <MenuItem onClick={() => handleSelect(onEdit)}>
            <ListItemIcon>
              <EditIcon />
            </ListItemIcon>
            <ListItemText>{t('routines.edit')}</ListItemText>
          </MenuItem>
        }
        {onArchive && (
          <MenuItem onClick={() => handleSelect(onArchive)}>
            <ListItemIcon>
              <ArchiveIcon />
            </ListItemIcon>
            <ListItemText>{t('routines.archive')}</ListItemText>
          </MenuItem>
        )}
        {/* Last and in red: it cannot be undone. It still asks for confirmation. */}
        <MenuItem onClick={() => handleSelect(onDelete)} sx={{ color: 'error.main' }}>
          <ListItemIcon sx={{ color: 'inherit' }}>
            <DeleteIcon />
          </ListItemIcon>
          <ListItemText>{t('routines.delete')}</ListItemText>
        </MenuItem>
      </Menu>
    </>
  )
}
