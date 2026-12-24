import FormControl from '@mui/material/FormControl'
import FormHelperText from '@mui/material/FormHelperText'
import FormLabel from '@mui/material/FormLabel'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import { useId } from 'react'
import { useLanguage } from '../languages/language.ts'
import { WEEKDAYS, type Schedule, type Weekday } from './schedule.ts'

/** Weekday name in the given language; 2024-01-01 was a Monday, like WEEKDAYS[0]. */
function getWeekdayName(weekday: Weekday, language: string, width: 'long' | 'short'): string {
  return new Intl.DateTimeFormat(language, { weekday: width, timeZone: 'UTC' }).format(
    Date.UTC(2024, 0, 1 + WEEKDAYS.indexOf(weekday)),
  )
}

interface Props {
  schedule: Schedule
  /** Message of the problem to show in a field, if it has one. */
  getError: (path: string) => string | undefined
  onChange: (schedule: Schedule) => void
}

export function ScheduleFields({ schedule, getError, onChange }: Props) {
  const { language, t } = useLanguage()
  const id = useId()
  const { frequency, interval, weekdays, startDate, time, endDate } = schedule
  const weekdaysError = getError('schedule.weekdays')
  const update = (changes: Partial<Schedule>) => onChange({ ...schedule, ...changes })

  const showError = (path: string) => {
    const message = getError(path)
    return { error: message !== undefined, helperText: message }
  }

  return (
    <Stack component="section" aria-label={t('schedule.title')} spacing={3}>
      <FormControl>
        <FormLabel id={`${id}-frequency`} sx={{ mb: 1 }}>
          {t('schedule.frequency')}
        </FormLabel>
        <ToggleButtonGroup
          exclusive
          fullWidth
          aria-labelledby={`${id}-frequency`}
          value={frequency}
          // null when the chosen one is pressed again: one is always required.
          onChange={(_, value: Schedule['frequency'] | null) =>
            value && update({ frequency: value })
          }
        >
          <ToggleButton value="daily">{t('schedule.daily')}</ToggleButton>
          <ToggleButton value="weekly">{t('schedule.weekly')}</ToggleButton>
        </ToggleButtonGroup>
      </FormControl>

      <TextField
        label={t(frequency === 'daily' ? 'schedule.intervalDays' : 'schedule.intervalWeeks')}
        type="number"
        value={Number.isNaN(interval) ? '' : interval}
        onChange={(e) =>
          update({ interval: e.target.value === '' ? Number.NaN : Number(e.target.value) })
        }
        slotProps={{ htmlInput: { min: 1, inputMode: 'numeric' } }}
        {...showError('schedule.interval')}
      />

      {frequency === 'weekly' && (
        <FormControl error={weekdaysError !== undefined}>
          <FormLabel id={`${id}-weekdays`} sx={{ mb: 1 }}>
            {t('schedule.weekdays')}
          </FormLabel>
          <ToggleButtonGroup
            aria-labelledby={`${id}-weekdays`}
            value={weekdays}
            onChange={(_, value: Weekday[]) => update({ weekdays: value })}
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(4, 1fr)', sm: 'repeat(7, 1fr)' },
            }}
          >
            {WEEKDAYS.map((weekday) => (
              <ToggleButton
                key={weekday}
                value={weekday}
                aria-label={getWeekdayName(weekday, language, 'long')}
              >
                {getWeekdayName(weekday, language, 'short')}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          {weekdaysError && <FormHelperText role="alert">{weekdaysError}</FormHelperText>}
        </FormControl>
      )}

      <TextField
        label={t('schedule.time')}
        type="time"
        value={time}
        onChange={(e) => update({ time: e.target.value })}
        slotProps={{ inputLabel: { shrink: true } }}
        {...showError('schedule.time')}
      />
      <TextField
        label={t('schedule.startDate')}
        type="date"
        value={startDate}
        onChange={(e) => update({ startDate: e.target.value })}
        slotProps={{ inputLabel: { shrink: true } }}
        {...showError('schedule.startDate')}
      />
      <TextField
        label={t('schedule.endDate')}
        type="date"
        value={endDate ?? ''}
        onChange={(e) => update({ endDate: e.target.value || null })}
        slotProps={{ inputLabel: { shrink: true } }}
        {...showError('schedule.endDate')}
      />
    </Stack>
  )
}
