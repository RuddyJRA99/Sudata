import { describe, expect, it } from 'vitest'
import {
  appendBlock,
  createBlock,
  duplicateBlock,
  findWeightUnit,
  formatPath,
  getBlock,
  moveBlock,
  moveIntoPrevious,
  moveOut,
  removeBlock,
  replaceBlock,
} from './blockTree.ts'
import type { RoutineBlock } from './routine.ts'
import { validateRoutine } from './validateRoutine.ts'

const rest = (seconds: number): RoutineBlock => ({ type: 'rest', notes: '', durationSeconds: seconds })
const repeat = (...children: RoutineBlock[]): RoutineBlock => ({ type: 'repeat', times: 2, children })
const tree = [rest(1), repeat(rest(2), repeat(rest(3))), rest(4)]

/** Compact view: the seconds of each rest, with the repeats in brackets. */
function shape(blocks: RoutineBlock[]): unknown[] {
  return blocks.map((block) =>
    block.type === 'repeat' ? shape(block.children) : block.type === 'rest' && block.durationSeconds,
  )
}

describe('blockTree', () => {
  it('finds, replaces and removes nested blocks without changing the original', () => {
    expect(getBlock(tree, [1, 1, 0])).toEqual(rest(3))
    expect(getBlock(tree, [0, 0])).toBeUndefined()
    expect(shape(replaceBlock(tree, [1, 1, 0], rest(9)))).toEqual([1, [2, [9]], 4])
    expect(shape(removeBlock(tree, [1, 0]))).toEqual([1, [[3]], 4])
    expect(shape(tree)).toEqual([1, [2, [3]], 4])
  })

  it('appends and duplicates', () => {
    expect(shape(appendBlock(tree, [], rest(9)))).toEqual([1, [2, [3]], 4, 9])
    expect(shape(appendBlock(tree, [1, 1], rest(9)))).toEqual([1, [2, [3, 9]], 4])
    expect(shape(duplicateBlock(tree, [1]))).toEqual([1, [2, [3]], [2, [3]], 4])
  })

  it('moves among its siblings, and not past the ends', () => {
    expect(shape(moveBlock(tree, [0], 1))).toEqual([[2, [3]], 1, 4])
    expect(shape(moveBlock(tree, [1, 1], -1))).toEqual([1, [[3], 2], 4])
    expect(moveBlock(tree, [0], -1)).toEqual(tree)
    expect(moveBlock(tree, [2], 1)).toEqual(tree)
  })

  it('moves into the repeat above and out of its own', () => {
    expect(shape(moveIntoPrevious(tree, [2]))).toEqual([1, [2, [3], 4]])
    expect(moveIntoPrevious(tree, [1])).toBe(tree)
    expect(shape(moveOut(tree, [1, 1, 0]))).toEqual([1, [2, [], 3], 4])
    expect(shape(moveOut(tree, [1, 0]))).toEqual([1, [[3]], 2, 4])
    expect(moveOut(tree, [0])).toBe(tree)
  })

  it('starts new blocks with the unit the routine already uses', () => {
    const heavy = { ...createBlock('repts', 'lb'), weight: 80 } as RoutineBlock
    expect(findWeightUnit([rest(1), createBlock('repts'), repeat(rest(2), heavy)])).toBe('lb')
    expect(findWeightUnit(tree)).toBeUndefined()
  })

  it('writes paths as the validation does', () => {
    const issues = validateRoutine({
      name: 'A',
      description: '',
      intensity: 5,
      schedule: {
        frequency: 'daily', interval: 1, weekdays: [], startDate: '2026-12-23', time: '07:00', endDate: null,
      },
      blocks: [repeat(createBlock('repts'))],
      listName: 'all',
    })
    expect(issues.map(({ path }) => path)).toEqual([`${formatPath([0, 0])}.name`])
  })
})
