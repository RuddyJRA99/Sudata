import type { RoutineBlock, WeightUnit } from './routine.ts'

// Changes to the tree of blocks of a routine. Blocks have no id, so each one is
// found by its position. Every function returns a new tree.

/** Index of the block in the routine, then in each repeat down to it. */
export type BlockPath = number[]

export type BlockType = RoutineBlock['type']

export function createBlock(type: BlockType, weightUnit: WeightUnit = 'kg'): RoutineBlock {
  const exercise = { name: '', description: '', notes: '', weight: 0, weightUnit }
  switch (type) {
    case 'repts':
      return { type, ...exercise, minAmount: 10, maxAmount: 10 }
    case 'countdown':
      return { type, ...exercise, durationSeconds: 30 }
    case 'rest':
      return { type, notes: '', durationSeconds: 60 }
    case 'repeat':
      return { type, times: 3, children: [] }
  }
}

/** Unit of the first weight of the routine, to start new blocks with it. */
export function findWeightUnit(blocks: RoutineBlock[]): WeightUnit | undefined {
  for (const block of blocks) {
    if (block.type === 'repeat') {
      const unit = findWeightUnit(block.children)
      if (unit) return unit
    } else if (block.type !== 'rest' && block.weight > 0) {
      return block.weightUnit
    }
  }
  return undefined
}

/** The same path the validation uses, such as blocks[0].children[1]. */
export function formatPath(path: BlockPath): string {
  return path.map((index, depth) => `${depth === 0 ? 'blocks' : '.children'}[${index}]`).join('')
}

/** Applies a change to the list that contains the block at the path. */
function editSiblings(
  blocks: RoutineBlock[],
  [index, ...rest]: BlockPath,
  edit: (siblings: RoutineBlock[], index: number) => RoutineBlock[],
): RoutineBlock[] {
  if (rest.length === 0) return edit(blocks, index)
  return blocks.map((block, i) =>
    i === index && block.type === 'repeat'
      ? { ...block, children: editSiblings(block.children, rest, edit) }
      : block,
  )
}

export function getBlock(blocks: RoutineBlock[], [index, ...rest]: BlockPath): RoutineBlock | undefined {
  const block = blocks[index]
  if (rest.length === 0) return block
  return block?.type === 'repeat' ? getBlock(block.children, rest) : undefined
}

export function replaceBlock(blocks: RoutineBlock[], path: BlockPath, block: RoutineBlock) {
  return editSiblings(blocks, path, (siblings, index) => siblings.with(index, block))
}

export function removeBlock(blocks: RoutineBlock[], path: BlockPath) {
  return editSiblings(blocks, path, (siblings, index) => siblings.toSpliced(index, 1))
}

/** Adds at the end of a repeat, or of the routine if the path is empty. */
export function appendBlock(blocks: RoutineBlock[], parent: BlockPath, block: RoutineBlock) {
  if (parent.length === 0) return [...blocks, block]
  const repeat = getBlock(blocks, parent)
  if (repeat?.type !== 'repeat') return blocks
  return replaceBlock(blocks, parent, { ...repeat, children: [...repeat.children, block] })
}

export function duplicateBlock(blocks: RoutineBlock[], path: BlockPath) {
  return editSiblings(blocks, path, (siblings, index) =>
    siblings.toSpliced(index + 1, 0, siblings[index]),
  )
}

/** Swaps the block with the one before (-1) or after (1) it. */
export function moveBlock(blocks: RoutineBlock[], path: BlockPath, offset: -1 | 1) {
  return editSiblings(blocks, path, (siblings, index) => {
    const target = index + offset
    if (target < 0 || target >= siblings.length) return siblings
    return siblings.with(index, siblings[target]).with(target, siblings[index])
  })
}

/** Moves the block to the end of the repeat that is just before it. */
export function moveIntoPrevious(blocks: RoutineBlock[], path: BlockPath) {
  const block = getBlock(blocks, path)
  const previous = [...path.slice(0, -1), path[path.length - 1] - 1]
  if (!block || getBlock(blocks, previous)?.type !== 'repeat') return blocks
  return appendBlock(removeBlock(blocks, path), previous, block)
}

/** Takes the block out of its repeat, leaving it just after it. */
export function moveOut(blocks: RoutineBlock[], path: BlockPath) {
  const block = getBlock(blocks, path)
  if (!block || path.length < 2) return blocks
  return editSiblings(removeBlock(blocks, path), path.slice(0, -1), (siblings, index) =>
    siblings.toSpliced(index + 1, 0, block),
  )
}
