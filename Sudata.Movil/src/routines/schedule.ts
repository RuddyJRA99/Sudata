import { RRule, type Weekday as RRuleWeekday } from 'rrule'

// Recurrences are stored as iCalendar text (RFC 5545), the format calendars use.
// Times have no zone: 07:00 means 07:00 wherever the phone is. The rrule library
// represents such times as UTC dates, so that conversion must not leave this file.

/** Ordered from Monday, like the numbers rrule uses. */
export const WEEKDAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'] as const
export type Weekday = (typeof WEEKDAYS)[number]

export interface Schedule {
  frequency: 'daily' | 'weekly'
  /** Every N days or weeks. */
  interval: number
  /** Only used when the frequency is weekly. */
  weekdays: Weekday[]
  /** YYYY-MM-DD */
  startDate: string
  /** HH:mm */
  time: string
  /** YYYY-MM-DD, included; null repeats forever. */
  endDate: string | null
}

const DAY_MS = 24 * 60 * 60 * 1000

export function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const parsed = new Date(`${date}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && toDateText(parsed) === date
}

export function isValidTime(time: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
}

function toDateText(utcDate: Date): string {
  return utcDate.toISOString().slice(0, 10)
}

function getWeekday(utcDate: Date): Weekday {
  return WEEKDAYS[(utcDate.getUTCDay() + 6) % 7]
}

/**
 * First day on or after startDate that matches the schedule. iCalendar counts
 * DTSTART as an occurrence, so it must be one of the chosen weekdays.
 */
export function getFirstDate({ frequency, weekdays, startDate }: Schedule): string {
  if (frequency === 'daily' || weekdays.length === 0) return startDate
  let date = new Date(`${startDate}T00:00:00Z`)
  while (!weekdays.includes(getWeekday(date))) date = new Date(date.getTime() + DAY_MS)
  return toDateText(date)
}

/** The schedule must already be valid. */
export function toRecurrence(schedule: Schedule): string {
  const { frequency, interval, weekdays, time, endDate } = schedule
  const compact = (text: string) => text.replace(/[-:]/g, '')

  const rule = [`FREQ=${frequency.toUpperCase()}`, `INTERVAL=${interval}`]
  if (frequency === 'weekly') {
    rule.push(`BYDAY=${WEEKDAYS.filter((day) => weekdays.includes(day)).join(',')}`)
  }
  if (endDate) rule.push(`UNTIL=${compact(endDate)}T235959`)

  return `DTSTART:${compact(getFirstDate(schedule))}T${compact(time)}00\nRRULE:${rule.join(';')}`
}

export function fromRecurrence(recurrence: string): Schedule {
  const { freq, interval, byweekday, dtstart, until } = RRule.fromString(recurrence).origOptions
  if (!dtstart || (freq !== RRule.DAILY && freq !== RRule.WEEKLY)) {
    throw new Error(`Unsupported recurrence: ${recurrence}`)
  }
  const days = (Array.isArray(byweekday) ? byweekday : []) as RRuleWeekday[]
  return {
    frequency: freq === RRule.DAILY ? 'daily' : 'weekly',
    interval: interval ?? 1,
    weekdays: days.map((day) => WEEKDAYS[day.weekday]),
    startDate: toDateText(dtstart),
    time: dtstart.toISOString().slice(11, 16),
    endDate: until ? toDateText(until) : null,
  }
}

/** Next occurrence strictly after the given moment, in the phone's time; null if none is left. */
export function getNextOccurrence(recurrence: string, after: Date): Date | null {
  const next = RRule.fromString(recurrence).after(
    new Date(
      Date.UTC(
        after.getFullYear(),
        after.getMonth(),
        after.getDate(),
        after.getHours(),
        after.getMinutes(),
        after.getSeconds(),
      ),
    ),
  )
  return (
    next &&
    new Date(
      next.getUTCFullYear(),
      next.getUTCMonth(),
      next.getUTCDate(),
      next.getUTCHours(),
      next.getUTCMinutes(),
    )
  )
}

/** Occurrence on the day of the given moment, even if its time has passed; null if none. */
export function getOccurrenceOn(recurrence: string, day: Date): Date | null {
  // A second before the day starts, so that an occurrence at midnight counts.
  const before = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, 0, -1)
  const next = getNextOccurrence(recurrence, before)
  return next?.toDateString() === day.toDateString() ? next : null
}

/** Weekly from today, with no weekday chosen yet. */
export function createDefaultSchedule(today: Date): Schedule {
  const pad = (value: number) => String(value).padStart(2, '0')
  return {
    frequency: 'weekly',
    interval: 1,
    weekdays: [],
    startDate: `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`,
    time: '07:00',
    endDate: null,
  }
}
