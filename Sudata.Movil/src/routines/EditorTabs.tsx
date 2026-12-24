import Box from '@mui/material/Box'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import { useId, type ReactNode } from 'react'
import { useLanguage, type TextKey } from '../languages/language.ts'

interface Props {
  labels: TextKey[]
  current: number
  onSelect: (tab: number) => void
  /** Content of the current tab. */
  children: ReactNode
}

export function EditorTabs({ labels, current, onSelect, children }: Props) {
  const { t } = useLanguage()
  const id = useId()
  const panelId = `${id}-panel`
  const getTabId = (tab: number) => `${id}-tab-${tab}`

  return (
    <>
      <Tabs
        variant="fullWidth"
        aria-label={t('editor.tabs')}
        value={current}
        onChange={(_, tab: number) => onSelect(tab)}
        // The side margins cancel those of the page, so the tabs use the whole width.
        sx={{ mx: -2, mb: 3 }}
      >
        {labels.map((label, tab) => (
          <Tab
            key={label}
            id={getTabId(tab)}
            aria-controls={panelId}
            label={t(label)}
          />
        ))}
      </Tabs>
      <Box role="tabpanel" id={panelId} aria-labelledby={getTabId(current)}>
        {children}
      </Box>
    </>
  )
}
