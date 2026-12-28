import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import { useLanguage } from '../languages/language.ts'
import { MAIN_BAR_HEIGHT } from '../theme/theme.ts'
import { ARCHIVE_LIST, DEFAULT_LIST, TODAY_LIST } from './routine.ts'

const LISTS = [TODAY_LIST, DEFAULT_LIST, ARCHIVE_LIST] as const

/** A list of routines. Its name is the text `routineLists.<id>`. */
export type RoutineListId = (typeof LISTS)[number]

interface Props {
  /** false while it is not known which one to open. */
  value: RoutineListId | false
  onChange: (list: RoutineListId) => void
  /** Id of the panel that shows the chosen list. */
  panelId: string
}

/** Chooses the list of routines to see: pills in a row, as the chat lists of WhatsApp. */
export function RoutineListTabs({ value, onChange, panelId }: Props) {
  const { t } = useLanguage()

  return (
    <Tabs
      value={value}
      onChange={(_, list: RoutineListId) => onChange(list)}
      // With many lists the row scrolls sideways, never the page.
      variant="scrollable"
      scrollButtons={false}
      aria-label={t('routineLists.label')}
      sx={{
        // Stays under the top bar, on top of the background that the bar extends behind it.
        position: 'sticky',
        top: `calc(env(safe-area-inset-top) + ${MAIN_BAR_HEIGHT}px)`,
        zIndex: (theme) => theme.zIndex.appBar + 1,
        minHeight: 44,
        mb: 1.5,
        borderBottom: 0,
        // The filled pill marks the chosen list instead of the line.
        '& .MuiTabs-indicator': { display: 'none' },
        '& [role=tablist]': { gap: 1 },
      }}
    >
      {LISTS.map((list) => (
        <Tab
          key={list}
          value={list}
          id={`${panelId}-${list}`}
          aria-controls={panelId}
          label={t(`routineLists.${list}`)}
          sx={{
            minHeight: 30,
            px: 1,
            py: 0,
            border: 1,
            borderColor: 'roles.outlineVariant',
            borderRadius: 999,
            color: 'roles.onSurfaceVariant',
            '&.Mui-selected': {
              color: 'roles.onSecondaryContainer',
              bgcolor: 'roles.secondaryContainer',
              borderColor: 'transparent',
            },
            '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -4 },
          }}
        />
      ))}
    </Tabs>
  )
}
