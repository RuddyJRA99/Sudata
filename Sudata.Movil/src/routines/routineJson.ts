import { DEFAULT_LIST, WEIGHT_UNITS, type RoutineBlock, type RoutineDraft } from './routine.ts'
import { WEEKDAYS, type Schedule } from './schedule.ts'
import type { RoutineIssue } from './validateRoutine.ts'

// The JSON a routine is imported from and edited with. This file checks its
// structure (properties and types); validateRoutine.ts checks the values.

type JsonObject = Record<string, unknown>

const BLOCK_PROPERTIES = {
  countdown: ['type', 'exerciseSlug', 'name', 'description', 'notes', 'weight', 'weightUnit', 'durationSeconds'],
  rest: ['type', 'notes', 'durationSeconds'],
  repts: [
    'type',
    'exerciseSlug',
    'name',
    'description',
    'notes',
    'weight',
    'weightUnit',
    'minAmount',
    'maxAmount',
  ],
  repeat: ['type', 'times', 'children'],
} satisfies Record<RoutineBlock['type'], string[]>
const BLOCK_TYPES = Object.keys(BLOCK_PROPERTIES) as RoutineBlock['type'][]

/** Reads values and collects every problem instead of stopping at the first one. */
class Reader {
  readonly issues: RoutineIssue[] = []

  object(value: unknown, path: string, allowed?: readonly string[]): JsonObject {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      this.issues.push({ path, key: 'error.mustBeObject' })
      return {}
    }
    if (allowed) this.checkProperties(value as JsonObject, path, allowed)
    return value as JsonObject
  }

  /** Unknown properties are reported: they are usually typing mistakes. */
  checkProperties(object: JsonObject, path: string, allowed: readonly string[]) {
    for (const property of Object.keys(object)) {
      if (allowed.includes(property)) continue
      this.issues.push({ path: joinPath(path, property), key: 'error.propertyUnknown' })
    }
  }

  text(object: JsonObject, path: string, property: string, fallback?: string): string {
    const value = object[property] ?? fallback
    if (typeof value === 'string') return value
    this.reportWrong(value, joinPath(path, property), 'error.mustBeText')
    return ''
  }

  number(object: JsonObject, path: string, property: string, fallback?: number): number {
    const value = object[property] ?? fallback
    if (typeof value === 'number') return value
    this.reportWrong(value, joinPath(path, property), 'error.mustBeNumber')
    return 0
  }

  list(object: JsonObject, path: string, property: string, fallback?: unknown[]): unknown[] {
    const value = object[property] ?? fallback
    if (Array.isArray(value)) return value
    this.reportWrong(value, joinPath(path, property), 'error.mustBeList')
    return []
  }

  /** undefined if the value is not one of the options. */
  option<T extends string>(value: unknown, path: string, options: readonly T[]): T | undefined {
    const option = options.find((candidate) => candidate === value)
    if (!option) {
      this.issues.push({ path, key: 'error.optionInvalid', values: { options: options.join(', ') } })
    }
    return option
  }

  private reportWrong(value: unknown, path: string, key: RoutineIssue['key']) {
    const missing = value === undefined || value === null
    this.issues.push({ path, key: missing ? 'error.propertyMissing' : key })
  }
}

function joinPath(path: string, property: string): string {
  return path ? `${path}.${property}` : property
}

function readSchedule(reader: Reader, value: unknown): Schedule {
  const path = 'schedule'
  const schedule = reader.object(value, path, [
    'frequency',
    'interval',
    'weekdays',
    'startDate',
    'time',
    'endDate',
  ])
  return {
    frequency:
      reader.option(schedule.frequency, `${path}.frequency`, ['daily', 'weekly']) ?? 'weekly',
    interval: reader.number(schedule, path, 'interval', 1),
    weekdays: reader
      .list(schedule, path, 'weekdays', [])
      .map((day, index) => reader.option(day, `${path}.weekdays[${index}]`, WEEKDAYS))
      .filter((day) => day !== undefined),
    startDate: reader.text(schedule, path, 'startDate'),
    time: reader.text(schedule, path, 'time'),
    endDate: reader.text(schedule, path, 'endDate', '') || null,
  }
}

/** The unit is only optional without weight: guessing it would change the load. */
function readWeight(reader: Reader, block: JsonObject, path: string) {
  // Files written before there were units gave the weight in kilograms.
  if (isOldWeight(block)) {
    return { weight: reader.number(block, path, 'weightKg'), weightUnit: 'kg' as const }
  }
  const weight = reader.number(block, path, 'weight', 0)
  const unit = block.weightUnit ?? (weight === 0 ? 'kg' : undefined)
  if (unit === undefined) {
    reader.issues.push({ path: `${path}.weightUnit`, key: 'error.propertyMissing' })
  }
  const weightUnit =
    unit === undefined ? 'kg' : reader.option(unit, `${path}.weightUnit`, WEIGHT_UNITS)
  return { weight, weightUnit: weightUnit ?? 'kg' }
}

function isOldWeight(block: JsonObject): boolean {
  return 'weightKg' in block && !('weight' in block) && !('weightUnit' in block)
}

function readBlocks(reader: Reader, values: unknown[], path: string): RoutineBlock[] {
  return values.flatMap((value, index) => readBlock(reader, value, `${path}[${index}]`) ?? [])
}

function readBlock(reader: Reader, value: unknown, path: string): RoutineBlock | undefined {
  const issueCount = reader.issues.length
  const block = reader.object(value, path)
  if (reader.issues.length > issueCount) return undefined
  const type = reader.option(block.type, `${path}.type`, BLOCK_TYPES)
  if (!type) return undefined
  const properties: string[] = BLOCK_PROPERTIES[type]
  const allowsOldWeight = properties.includes('weight') && isOldWeight(block)
  reader.checkProperties(block, path, allowsOldWeight ? [...properties, 'weightKg'] : properties)

  const readSlug = () => {
    const exerciseSlug = reader.text(block, path, 'exerciseSlug', '')
    return exerciseSlug ? { exerciseSlug } : {}
  }
  const readExercise = () => ({
    ...readSlug(),
    name: reader.text(block, path, 'name'),
    description: reader.text(block, path, 'description', ''),
    notes: reader.text(block, path, 'notes', ''),
    ...readWeight(reader, block, path),
  })
  switch (type) {
    case 'countdown':
      return {
        type,
        ...readExercise(),
        durationSeconds: reader.number(block, path, 'durationSeconds'),
      }
    case 'rest':
      return {
        type,
        notes: reader.text(block, path, 'notes', ''),
        durationSeconds: reader.number(block, path, 'durationSeconds'),
      }
    case 'repts':
      return {
        type,
        ...readExercise(),
        minAmount: reader.number(block, path, 'minAmount'),
        maxAmount: reader.number(block, path, 'maxAmount'),
      }
    case 'repeat':
      return {
        type,
        times: reader.number(block, path, 'times'),
        children: readBlocks(reader, reader.list(block, path, 'children'), `${path}.children`),
      }
  }
}

function toSyntaxIssue(error: unknown): RoutineIssue {
  // Only some browsers say where the mistake is.
  const line = /line (\d+)/.exec(String(error))?.[1]
  return line ? { key: 'error.jsonSyntaxLine', values: { line } } : { key: 'error.jsonSyntax' }
}

export type ParsedRoutine =
  | { draft: RoutineDraft; issues: [] }
  /** The text cannot be understood as a routine. */
  | { draft: null; issues: RoutineIssue[] }

export function parseRoutineJson(text: string): ParsedRoutine {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch (error) {
    return { draft: null, issues: [toSyntaxIssue(error)] }
  }

  const reader = new Reader()
  const root = reader.object(value, '', ['name', 'description', 'intensity', 'schedule', 'blocks'])
  if (reader.issues.some(({ key }) => key === 'error.mustBeObject')) {
    return { draft: null, issues: reader.issues }
  }
  const draft: RoutineDraft = {
    name: reader.text(root, '', 'name'),
    description: reader.text(root, '', 'description', ''),
    intensity: reader.number(root, '', 'intensity'),
    schedule: readSchedule(reader, root.schedule),
    blocks: readBlocks(reader, reader.list(root, '', 'blocks'), 'blocks'),
    // Not part of the JSON.
    listName: DEFAULT_LIST,
  }
  return reader.issues.length > 0 ? { draft: null, issues: reader.issues } : { draft, issues: [] }
}

/** Always writes the properties in the same order, whatever their order in the database. */
function toOrderedBlock(block: RoutineBlock): JsonObject {
  const values: JsonObject = { ...block }
  if (block.type === 'repeat') values.children = block.children.map(toOrderedBlock)
  return Object.fromEntries(
    BLOCK_PROPERTIES[block.type].map((property) => [property, values[property]]),
  )
}

export function toRoutineJson(draft: RoutineDraft): string {
  const { name, description, intensity, schedule, blocks } = draft
  return JSON.stringify(
    { name, description, intensity, schedule, blocks: blocks.map(toOrderedBlock) },
    null,
    2,
  )
}
