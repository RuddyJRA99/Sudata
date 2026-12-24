import type { TextKey } from '../languages/language.ts'
import {
  MAX_INTENSITY,
  MAX_TIMES,
  MIN_INTENSITY,
  type RoutineBlock,
  type RoutineDraft,
} from './routine.ts'
import { getFirstDate, isValidDate, isValidTime, type Schedule } from './schedule.ts'

export interface RoutineIssue {
  key: TextKey
  /** Values for the placeholders of the text. */
  values?: Record<string, string>
  /** Where it is in the routine's JSON, such as blocks[0].times. */
  path?: string
}

function isIntegerFrom(minimum: number, value: number): boolean {
  return Number.isInteger(value) && value >= minimum
}

export function validateDetails({
  name,
  intensity,
}: Pick<RoutineDraft, 'name' | 'intensity'>): RoutineIssue[] {
  const issues: RoutineIssue[] = []
  if (!name.trim()) issues.push({ path: 'name', key: 'error.routineNameRequired' })
  if (!isIntegerFrom(MIN_INTENSITY, intensity) || intensity > MAX_INTENSITY) {
    issues.push({ path: 'intensity', key: 'error.intensityInvalid' })
  }
  return issues
}

export function validateSchedule(schedule: Schedule): RoutineIssue[] {
  const { frequency, interval, weekdays, startDate, time, endDate } = schedule
  const issues: RoutineIssue[] = []
  if (!isIntegerFrom(1, interval)) issues.push({ path: 'schedule.interval', key: 'error.intervalInvalid' })
  if (frequency === 'weekly' && weekdays.length === 0) {
    issues.push({ path: 'schedule.weekdays', key: 'error.weekdayRequired' })
  }
  if (!isValidTime(time)) issues.push({ path: 'schedule.time', key: 'error.timeInvalid' })
  if (!isValidDate(startDate)) {
    issues.push({ path: 'schedule.startDate', key: 'error.startDateInvalid' })
  } else if (endDate !== null && (!isValidDate(endDate) || endDate < getFirstDate(schedule))) {
    issues.push({ path: 'schedule.endDate', key: 'error.endDateInvalid' })
  }
  return issues
}

function validateBlock(block: RoutineBlock, path: string): RoutineIssue[] {
  const issues: RoutineIssue[] = []
  const report = (property: string, key: TextKey) =>
    issues.push({ path: `${path}.${property}`, key })

  if (block.type === 'repeat') {
    if (!isIntegerFrom(1, block.times) || block.times > MAX_TIMES) report('times', 'error.timesInvalid')
    if (block.children.length === 0) report('children', 'error.repeatEmpty')
    return [...issues, ...validateList(block.children, `${path}.children`)]
  }

  if (block.type !== 'rest' && !block.name.trim()) report('name', 'error.eventNameRequired')
  if (block.type === 'repts') {
    if (!isIntegerFrom(1, block.minAmount)) report('minAmount', 'error.amountInvalid')
    else if (!isIntegerFrom(block.minAmount, block.maxAmount)) {
      report('maxAmount', 'error.amountInvalid')
    }
  } else if (!isIntegerFrom(1, block.durationSeconds)) {
    report('durationSeconds', 'error.durationInvalid')
  }
  if (block.type !== 'rest' && !(Number.isFinite(block.weight) && block.weight >= 0)) {
    report('weight', 'error.weightInvalid')
  }
  return issues
}

function validateList(blocks: RoutineBlock[], path: string): RoutineIssue[] {
  return blocks.flatMap((block, index) => validateBlock(block, `${path}[${index}]`))
}

function validateBlocks(blocks: RoutineBlock[]): RoutineIssue[] {
  if (blocks.length === 0) return [{ path: 'blocks', key: 'error.routineEmpty' }]
  return validateList(blocks, 'blocks')
}

/** Every problem that prevents saving the routine; empty if it is valid. */
export function validateRoutine(draft: RoutineDraft): RoutineIssue[] {
  return [
    ...validateDetails(draft),
    ...validateSchedule(draft.schedule),
    ...validateBlocks(draft.blocks),
  ]
}
