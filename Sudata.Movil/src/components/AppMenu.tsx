import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useState } from 'react'
import { useLanguage } from '../languages/language.ts'

interface Props {
  /** Without it, the menu does not offer the settings screen. */
  onSettings?: () => void
  /** Without it, the menu does not offer the about screen. */
  onAbout?: () => void
}

/** The general options of the app. */
export function AppMenu({ onSettings, onAbout }: Props) {
  const { t } = useLanguage()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  function handleSettings() {
    setAnchor(null)
    onSettings?.()
  }

  function handleAbout() {
    setAnchor(null)
    onAbout?.()
  }

  return (
    <>
      <IconButton
        aria-label={t('menu.open')}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { width: 'min(260px, calc(100vw - 32px))' } } }}
      >
        {onSettings && (
          <MenuItem onClick={handleSettings}>
            <ListItemIcon>
              <SettingsOutlinedIcon />
            </ListItemIcon>
            <ListItemText>{t('settings.title')}</ListItemText>
          </MenuItem>
        )}
        {onAbout && (
          <MenuItem onClick={handleAbout}>
            <ListItemIcon>
              <InfoOutlinedIcon />
            </ListItemIcon>
            <ListItemText>{t('about.open')}</ListItemText>
          </MenuItem>
        )}
      </Menu>
    </>
  )
}
