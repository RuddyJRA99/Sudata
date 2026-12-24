import { afterEach, describe, expect, it, vi } from 'vitest'
import { fromRecurrence, getNextOccurrence, toRecurrence, type Schedule } from './schedule.ts'

const biweekly: Schedule = {
  frequency: 'weekly',
  interval: 2,
  weekdays: ['MO', 'TH'],
  startDate: '2026-12-24', // Thursday
  time: '07:00',
  endDate: null,
}

function listOccurrences(recurrence: string, from: Date, count: number): (string | null)[] {
  const pad = (value: number) => String(value).padStart(2, '0')
  const result: (string | null)[] = []
  let current: Date | null = from
  for (let i = 0; i < count && current; i++) {
    current = getNextOccurrence(recurrence, current)
    result.push(
      current &&
        `${current.getFullYear()}-${pad(current.getMonth() + 1)}-${pad(current.getDate())} ` +
          `${pad(current.getHours())}:${pad(current.getMinutes())}`,
    )
  }
  return result
}

describe('schedule', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('writes standard iCalendar text', () => {
    expect(toRecurrence(biweekly)).toBe(
      'DTSTART:20261224T070000\nRRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,TH',
    )
  })

  it.each<Schedule>([
    biweekly,
    { ...biweekly, endDate: '2027-03-01' },
    { ...biweekly, frequency: 'daily', weekdays: [], interval: 3, time: '23:45' },
  ])('survives a round trip', (schedule) => {
    expect(fromRecurrence(toRecurrence(schedule))).toEqual(schedule)
  })

  it('moves the start to the first chosen weekday', () => {
    const recurrence = toRecurrence({ ...biweekly, startDate: '2026-12-25' })
    expect(fromRecurrence(recurrence).startDate).toBe('2026-12-28')
  })

  it.each(['America/Havana', 'UTC', 'Asia/Tokyo', 'Pacific/Kiritimati'])(
    'keeps the local time in %s',
    (zone) => {
      vi.stubEnv('TZ', zone)
      expect(
        listOccurrences(toRecurrence(biweekly), new Date(2026, 11, 23, 22, 0), 4),
      ).toEqual(['2026-12-24 07:00', '2027-01-04 07:00', '2027-01-07 07:00', '2027-01-18 07:00'])
    },
  )

  it('keeps the local time across a daylight saving change', () => {
    vi.stubEnv('TZ', 'America/New_York') // Changes on 2027-03-14.
    const daily = toRecurrence({ ...biweekly, frequency: 'daily', interval: 1 })
    expect(listOccurrences(daily, new Date(2027, 2, 13, 0, 0), 3)).toEqual([
      '2027-03-13 07:00',
      '2027-03-14 07:00',
      '2027-03-15 07:00',
    ])
  })

  it('includes the end date and nothing after it', () => {
    const recurrence = toRecurrence({ ...biweekly, endDate: '2027-01-04' })
    expect(listOccurrences(recurrence, new Date(2026, 11, 25), 3)).toEqual([
      '2027-01-04 07:00',
      null,
    ])
  })
})
