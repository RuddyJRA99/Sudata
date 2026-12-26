import { describe, expect, it } from 'vitest'
import type { RoutineDraft } from './routine.ts'
import { parseRoutineJson, toRoutineJson } from './routineJson.ts'

const draft: RoutineDraft = {
  name: 'Legs',
  description: 'Strength',
  intensity: 7,
  schedule: {
    frequency: 'weekly',
    interval: 2,
    weekdays: ['MO', 'TH'],
    startDate: '2026-12-24',
    time: '07:00',
    endDate: '2027-03-01',
  },
  blocks: [
    {
      type: 'repeat',
      times: 3,
      children: [
        { type: 'repts', name: 'Squat', description: 'd', notes: 'n', weight: 22.5, weightUnit: 'kg', minAmount: 10, maxAmount: 15 },
        { type: 'rest', notes: '', durationSeconds: 60 },
        { type: 'repeat', times: 2, children: [] },
      ],
    },
    { type: 'countdown', name: 'Plank', description: '', notes: '', weight: 0, weightUnit: 'kg', durationSeconds: 30 },
  ],
  listName: 'all',
}
const schedule = { frequency: 'daily', startDate: '2026-12-24', time: '07:00' }
const minimal = { name: 'A', intensity: 5, schedule, blocks: [] as unknown[] }
const parse = (value: unknown) => parseRoutineJson(JSON.stringify(value))

describe('routineJson', () => {
  it('survives a round trip', () => {
    expect(parseRoutineJson(toRoutineJson(draft))).toEqual({ draft, issues: [] })
  })

  it('fills in the optional properties', () => {
    const blocks = [{ type: 'repts', name: 'Squat', minAmount: 10, maxAmount: 15 }]
    expect(parse({ ...minimal, blocks }).draft).toEqual({
      name: 'A',
      description: '',
      intensity: 5,
      schedule: { ...schedule, interval: 1, weekdays: [], endDate: null },
      blocks: [{ ...blocks[0], description: '', notes: '', weight: 0, weightUnit: 'kg' }],
      listName: 'all',
    })
  })

  const lift = { type: 'repts', name: 'Squat', minAmount: 5, maxAmount: 5 }
  const parseLift = (weight: object) => parse({ ...minimal, blocks: [{ ...lift, ...weight }] })

  it('keeps the unit of each weight', () => {
    expect(parseLift({ weight: 80, weightUnit: 'lb' }).draft?.blocks[0]).toMatchObject({
      weight: 80,
      weightUnit: 'lb',
    })
  })

  it('reads old files, which gave the weight in kilograms', () => {
    const block = parseLift({ weightKg: 36.3 }).draft?.blocks[0]
    expect(block).toMatchObject({ weight: 36.3, weightUnit: 'kg' })
    expect(block).not.toHaveProperty('weightKg')
  })

  it.each([
    [{ weight: 80 }, 'blocks[0].weightUnit', 'error.propertyMissing'],
    [{ weight: 80, weightUnit: 'st' }, 'blocks[0].weightUnit', 'error.optionInvalid'],
    [{ weight: 80, weightUnit: 'lb', weightKg: 36 }, 'blocks[0].weightKg', 'error.propertyUnknown'],
  ])('rejects the weight %j', (weight, path, key) => {
    const { issues } = parseLift(weight)
    expect(issues).toHaveLength(1)
    expect(issues[0]).toMatchObject({ path, key })
  })

  it('keeps the exercise an event is related to', () => {
    const blocks = [{ type: 'repts', exerciseSlug: 'arnold-press', name: 'A', minAmount: 8, maxAmount: 8 }]
    const { draft: result } = parse({ ...minimal, blocks })
    expect(result!.blocks[0]).toMatchObject({ exerciseSlug: 'arnold-press' })
    expect(toRoutineJson(result!)).toContain('"exerciseSlug": "arnold-press"')
  })

  it.each(['', '{', '{"name": }'])('reports the syntax of %j', (text) => {
    const { draft: result, issues } = parseRoutineJson(text)
    expect(result).toBeNull()
    expect(issues).toHaveLength(1)
    expect(issues[0].key).toMatch(/^error\.jsonSyntax/)
  })

  it.each([
    [[], '', 'error.mustBeObject'],
    [null, '', 'error.mustBeObject'],
    [{ ...minimal, name: undefined }, 'name', 'error.propertyMissing'],
    [{ ...minimal, name: 5 }, 'name', 'error.mustBeText'],
    [{ ...minimal, intensity: '5' }, 'intensity', 'error.mustBeNumber'],
    [{ ...minimal, blocks: {} }, 'blocks', 'error.mustBeList'],
    [{ ...minimal, other: 1 }, 'other', 'error.propertyUnknown'],
    [{ ...minimal, schedule: undefined }, 'schedule', 'error.mustBeObject'],
    [{ ...minimal, schedule: { ...schedule, weekdays: ['MO', 'LU'] } }, 'schedule.weekdays[1]', 'error.optionInvalid'],
    [{ ...minimal, blocks: [null] }, 'blocks[0]', 'error.mustBeObject'],
    [{ ...minimal, blocks: [{ type: 'if' }] }, 'blocks[0].type', 'error.optionInvalid'],
    [
      { ...minimal, blocks: [{ type: 'repeat', times: 2, children: [{ type: 'rest', name: 'x', durationSeconds: 5 }] }] },
      'blocks[0].children[0].name',
      'error.propertyUnknown',
    ],
  ])('reports where the problem of %j is', (value, path, key) => {
    const result = parse(value)
    expect(result.draft).toBeNull()
    expect(result.issues[0]).toMatchObject({ path, key })
  })
})
