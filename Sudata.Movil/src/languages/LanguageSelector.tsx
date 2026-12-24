import TranslateIcon from '@mui/icons-material/Translate'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { useState } from 'react'
import { changeLanguage, languages, useLanguage, type Language } from './language.ts'

export function LanguageSelector({ onError }: { onError: () => void }) {
  const { language, t } = useLanguage()
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  function handleSelect(code: Language) {
    setAnchor(null)
    changeLanguage(code).catch(onError)
  }

  return (
    <>
      <IconButton
        aria-label={t('language.label')}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={(e) => setAnchor(e.currentTarget)}
      >
        <TranslateIcon />
      </IconButton>
      <Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        {languages.map(({ code, name }) => (
          <MenuItem
            key={code}
            role="menuitemradio"
            aria-checked={code === language}
            selected={code === language}
            lang={code}
            onClick={() => handleSelect(code)}
          >
            {name}
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}
