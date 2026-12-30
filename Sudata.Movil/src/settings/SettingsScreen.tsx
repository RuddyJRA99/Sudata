import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { getLanguageName, useLanguage } from '../languages/language.ts'
import { isWakeLockSupported } from '../routines/player/useWakeLock.ts'
import { SETTINGS, type SettingName, type Settings } from './definitions.ts'
import { useSettings } from './settings.ts'

interface Props {
  onChange: <Name extends SettingName>(name: Name, value: Settings[Name]) => void
}

// Long options take more lines instead of being cut on a narrow phone.
const WRAP = { whiteSpace: 'normal' }

/** The options of the user. Each change is saved as soon as it is made. */
export function SettingsScreen({ onChange }: Props) {
  const { t } = useLanguage()
  const { keepScreenOn, language } = useSettings()

  return (
    // The top space keeps the label of the first field from being cut.
    <Stack spacing={3} sx={{ pt: 1 }}>
      <TextField
        select
        fullWidth
        label={t(SETTINGS.keepScreenOn.labelKey)}
        value={keepScreenOn}
        disabled={!isWakeLockSupported}
        helperText={t(
          isWakeLockSupported
            ? 'settings.keepScreenOnHelp'
            : 'settings.keepScreenOnUnsupported',
        )}
        onChange={(e) => onChange('keepScreenOn', e.target.value as Settings['keepScreenOn'])}
        slotProps={{ select: { sx: { '& .MuiSelect-select.MuiSelect-select': WRAP } } }}
      >
        {SETTINGS.keepScreenOn.options.map((option) => (
          <MenuItem key={option} value={option} sx={WRAP}>
            {t(`settings.keepScreenOn.${option}`)}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        fullWidth
        label={t(SETTINGS.language.labelKey)}
        value={language}
        helperText={t('settings.languageHelp')}
        onChange={(e) => onChange('language', e.target.value as Settings['language'])}
        slotProps={{ select: { sx: { '& .MuiSelect-select.MuiSelect-select': WRAP } } }}
      >
        {SETTINGS.language.options.map((option) => (
          <MenuItem key={option} value={option} lang={option} sx={WRAP}>
            {getLanguageName(option)}
          </MenuItem>
        ))}
      </TextField>
    </Stack>
  )
}
