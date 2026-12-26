import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import CheckIcon from '@mui/icons-material/Check'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import TranslateIcon from '@mui/icons-material/Translate'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useState } from 'react'
import { changeLanguage, languages, useLanguage, type Language } from '../languages/language.ts'

interface Props {
  /** Without it, the menu does not offer the about screen. */
  onAbout?: () => void
  onLanguageError: () => void
}

/** The general options of the app. New ones are added to the main view. */
export function AppMenu({ onAbout, onLanguageError }: Props) {
  const { language, t } = useLanguage()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  // The languages replace the options in place: a side submenu does not fit a phone.
  const [view, setView] = useState<'main' | 'languages'>('main')
  const [hasGoneBack, setHasGoneBack] = useState(false)

  function handleOpen(button: HTMLElement) {
    setView('main')
    setHasGoneBack(false)
    setAnchor(button)
  }

  function handleBack() {
    setView('main')
    setHasGoneBack(true)
  }

  function handleAbout() {
    setAnchor(null)
    onAbout?.()
  }

  function handleLanguage(code: Language) {
    setAnchor(null)
    changeLanguage(code).catch(onLanguageError)
  }

  return (
    <>
      <IconButton
        aria-label={t('menu.open')}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={(e) => handleOpen(e.currentTarget)}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        // The same width in both views, so the menu does not jump between them.
        slotProps={{ paper: { sx: { width: 'min(260px, calc(100vw - 32px))' } } }}
      >
        {view === 'main'
          ? [
              <MenuItem
                key="language"
                autoFocus={hasGoneBack}
                aria-haspopup="menu"
                onClick={() => setView('languages')}
              >
                <ListItemIcon>
                  <TranslateIcon />
                </ListItemIcon>
                <ListItemText>{t('language.label')}</ListItemText>
                <ChevronRightIcon color="action" />
              </MenuItem>,
              onAbout && (
                <MenuItem key="about" onClick={handleAbout}>
                  <ListItemIcon>
                    <InfoOutlinedIcon />
                  </ListItemIcon>
                  <ListItemText>{t('about.open')}</ListItemText>
                </MenuItem>
              ),
            ]
          : [
              <MenuItem key="back" onClick={handleBack}>
                <ListItemIcon>
                  <ArrowBackIcon />
                </ListItemIcon>
                <ListItemText>{t('menu.back')}</ListItemText>
              </MenuItem>,
              <Divider key="divider" />,
              ...languages.map(({ code, name }) => (
                <MenuItem
                  key={code}
                  role="menuitemradio"
                  aria-checked={code === language}
                  selected={code === language}
                  autoFocus={code === language}
                  lang={code}
                  onClick={() => handleLanguage(code)}
                >
                  <ListItemIcon>{code === language && <CheckIcon />}</ListItemIcon>
                  <ListItemText>{name}</ListItemText>
                </MenuItem>
              )),
            ]}
      </Menu>
    </>
  )
}
