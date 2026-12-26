import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { ConfirmDialog } from '../../components/ConfirmDialog.tsx'
import { useEventName } from '../../exercises/useEventName.ts'
import { useLanguage } from '../../languages/language.ts'
import {
  appendBlock,
  createBlock,
  findWeightUnit,
  formatPath,
  getBlock,
  removeBlock,
  replaceBlock,
  type BlockPath,
  type BlockType,
} from '../blockTree.ts'
import type { RoutineBlock } from '../routine.ts'
import type { RoutineIssue } from '../validateRoutine.ts'
import { AddBlockButton } from './AddBlockButton.tsx'
import { APPEARANCE } from './appearance.ts'
import { BlockMenu } from './BlockMenu.tsx'
import { EventCard } from './EventCard.tsx'
import { EventDrawer } from './EventDrawer.tsx'
import { RepeatCard } from './RepeatCard.tsx'

interface Props {
  blocks: RoutineBlock[]
  /** Problems to show; empty until the user tries to save. */
  issues: RoutineIssue[]
  onChange: (blocks: RoutineBlock[]) => void
}

/** Builds the routine by stacking blocks; repeats hold other blocks inside. */
export function BlockEditor({ blocks, issues, onChange }: Props) {
  const { t } = useLanguage()
  const getEventName = useEventName()
  // The paths are kept after closing, so nothing vanishes during the animation.
  const [editing, setEditing] = useState<BlockPath | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [deleting, setDeleting] = useState<BlockPath | null>(null)
  const [isConfirming, setIsConfirming] = useState(false)

  const edited = editing && getBlock(blocks, editing)

  /** Problems of the block at the path, not of the ones inside it. */
  function getErrors(path: BlockPath): string[] {
    const prefix = formatPath(path)
    const messages = issues
      .filter((issue) => issue.path?.slice(0, issue.path.lastIndexOf('.')) === prefix)
      .map(({ key, values }) => t(key, values))
    return [...new Set(messages)]
  }

  function getFieldError(property: string): string | undefined {
    if (!editing) return undefined
    const path = `${formatPath(editing)}.${property}`
    const issue = issues.find((candidate) => candidate.path === path)
    return issue && t(issue.key, issue.values)
  }

  function openEditor(path: BlockPath) {
    setEditing(path)
    setIsEditing(true)
  }

  function handleAdd(parent: BlockPath, type: BlockType) {
    const parentBlock = parent.length > 0 ? getBlock(blocks, parent) : undefined
    const siblings = parentBlock?.type === 'repeat' ? parentBlock.children : blocks
    onChange(appendBlock(blocks, parent, createBlock(type, findWeightUnit(blocks))))
    // Exercises need a name, so their fields open right away.
    if (type === 'repts' || type === 'countdown') openEditor([...parent, siblings.length])
  }

  function handleDelete(path: BlockPath) {
    const block = getBlock(blocks, path)
    // Deleting a repeat with blocks inside loses all of them: ask first.
    if (block?.type === 'repeat' && block.children.length > 0) {
      setDeleting(path)
      setIsConfirming(true)
    } else {
      onChange(removeBlock(blocks, path))
    }
  }

  function confirmDelete() {
    if (isConfirming && deleting) onChange(removeBlock(blocks, deleting))
    setIsConfirming(false)
  }

  function renderList(list: RoutineBlock[], parent: BlockPath) {
    return (
      <Stack spacing={1}>
        {list.map((block, index) => {
          const path = [...parent, index]
          const name =
            block.type === 'repts' || block.type === 'countdown'
              ? getEventName(block) || t('blocks.unnamed')
              : t(APPEARANCE[block.type].name)
          const menu = (
            <BlockMenu
              name={name}
              blocks={blocks}
              path={path}
              onChange={onChange}
              onDelete={() => handleDelete(path)}
            />
          )
          return block.type === 'repeat' ? (
            <RepeatCard
              key={index}
              block={block}
              errors={getErrors(path)}
              menu={menu}
              onTimesChange={(times) => onChange(replaceBlock(blocks, path, { ...block, times }))}
            >
              {renderList(block.children, path)}
            </RepeatCard>
          ) : (
            <EventCard
              key={index}
              event={block}
              errors={getErrors(path)}
              menu={menu}
              onEdit={() => openEditor(path)}
            />
          )
        })}
        <AddBlockButton
          label={t(parent.length === 0 ? 'blocks.add' : 'blocks.addInside')}
          onAdd={(type) => handleAdd(parent, type)}
        />
      </Stack>
    )
  }

  return (
    <>
      {blocks.length === 0 && (
        <Typography color="textSecondary" sx={{ py: 3, textAlign: 'center' }}>
          {t('blocks.empty')}
        </Typography>
      )}
      {renderList(blocks, [])}

      <EventDrawer
        // Starts the fields again for each block.
        key={editing ? formatPath(editing) : ''}
        open={isEditing}
        event={edited && edited.type !== 'repeat' ? edited : null}
        getError={getFieldError}
        onChange={(event) => editing && onChange(replaceBlock(blocks, editing, event))}
        onClose={() => setIsEditing(false)}
      />
      <ConfirmDialog
        open={isConfirming}
        title={t('blocks.deleteTitle')}
        message={t('blocks.deleteMessage')}
        confirmLabel={t('blocks.delete')}
        onConfirm={confirmDelete}
        onClose={() => setIsConfirming(false)}
      />
    </>
  )
}
