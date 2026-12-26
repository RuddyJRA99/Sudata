import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { createRoutine, updateRoutine } from '../db/routines.ts'
import { TranslatableError } from '../languages/TranslatableError.ts'
import { useLanguage, type TextKey } from '../languages/language.ts'
import { BlockEditor } from './blocks/BlockEditor.tsx'
import { EditorTabs } from './EditorTabs.tsx'
import { IntensityField } from './IntensityField.tsx'
import { JsonField } from './JsonField.tsx'
import { DEFAULT_LIST, type Routine, type RoutineDraft } from './routine.ts'
import { parseRoutineJson, toRoutineJson } from './routineJson.ts'
import { createDefaultSchedule, fromRecurrence } from './schedule.ts'
import { ScheduleFields } from './ScheduleFields.tsx'
import {
  validateDetails,
  validateRoutine,
  validateSchedule,
  type RoutineIssue,
} from './validateRoutine.ts'

const TAB_LABELS: TextKey[] = ['editor.details', 'editor.schedule', 'editor.blocks']
const DETAILS_TAB = 0
const SCHEDULE_TAB = 1
const BLOCKS_TAB = 2

function toDraft(routine: Routine | null): RoutineDraft {
  if (!routine) {
    return {
      name: '',
      description: '',
      intensity: 5,
      schedule: createDefaultSchedule(new Date()),
      blocks: [],
      listName: DEFAULT_LIST,
    }
  }
  const { name, description, intensity, recurrence, blocks, listName } = routine
  return { name, description, intensity, schedule: fromRecurrence(recurrence), blocks, listName }
}

interface Props {
  /** null to create a new one. */
  routine: Routine | null
  /** Opens the JSON first, to load a complete routine from it. */
  startWithJson?: boolean
  onClose: () => void
}

/**
 * The forms, the blocks and the JSON edit the same draft: the JSON text is written
 * from it when shown, and every understandable change of the text goes back to it.
 */
export function RoutineEditor({ routine, startWithJson = false, onClose }: Props) {
  const { t } = useLanguage()
  const [draft, setDraft] = useState(() => toDraft(routine))
  const [jsonText, setJsonText] = useState(() => toRoutineJson(draft))
  const [tab, setTab] = useState(startWithJson ? BLOCKS_TAB : DETAILS_TAB)
  // The routine is built with blocks; its JSON is the other way to see them.
  const [isJson, setIsJson] = useState(startWithJson)
  // The problems are only shown after trying to save.
  const [showIssues, setShowIssues] = useState(false)
  const [error, setError] = useState<TextKey | null>(null)

  // Grows each time there are problems to bring into view.
  const [revealCount, setRevealCount] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (revealCount === 0) return
    const problem =
      formRef.current?.querySelector('[role="alert"]') ??
      formRef.current?.querySelector('[aria-invalid="true"]')
    problem?.scrollIntoView({ block: 'center' })
  }, [revealCount])

  /** Problems of the draft in each tab. */
  const tabIssues = useMemo(() => {
    const details = validateDetails(draft)
    const schedule = validateSchedule(draft.schedule)
    const others = new Set([...details, ...schedule].map(({ path }) => path))
    return [details, schedule, validateRoutine(draft).filter(({ path }) => !others.has(path))]
  }, [draft])
  const parseIssues = useMemo(() => parseRoutineJson(jsonText).issues, [jsonText])

  function getCurrentIssues(): RoutineIssue[] {
    if (tab !== BLOCKS_TAB || !isJson) return tabIssues[tab]
    // The JSON holds the whole routine, so everything can be corrected there.
    return parseIssues.length > 0 ? parseIssues : tabIssues.flat()
  }
  const currentIssues = getCurrentIssues()

  const update = (changes: Partial<RoutineDraft>) => setDraft({ ...draft, ...changes })

  function handleJsonChange(text: string) {
    setJsonText(text)
    const parsed = parseRoutineJson(text)
    if (parsed.draft) setDraft({ ...parsed.draft, listName: draft.listName })
  }

  /** The written JSON cannot be turned into a routine, so closing it would lose it. */
  function wouldLoseText(): boolean {
    return (
      tab === BLOCKS_TAB &&
      isJson &&
      parseIssues.length > 0 &&
      jsonText !== toRoutineJson(draft)
    )
  }

  function revealIssues() {
    setShowIssues(true)
    setRevealCount((count) => count + 1)
  }

  function goTo(target: number) {
    if (target === tab) return
    if (wouldLoseText()) return revealIssues()
    if (target === BLOCKS_TAB) setJsonText(toRoutineJson(draft))
    setTab(target)
    setError(null)
  }

  function handleModeChange(toJson: boolean) {
    if (!toJson && wouldLoseText()) return revealIssues()
    if (toJson) setJsonText(toRoutineJson(draft))
    setIsJson(toJson)
    setShowIssues(false)
    setError(null)
  }

  function handleFileLoaded(text: string) {
    const parsed = parseRoutineJson(text)
    // A file that is understood is shown formatted; otherwise as it is, to correct it.
    setJsonText(parsed.draft ? toRoutineJson(parsed.draft) : text)
    if (parsed.draft) setDraft({ ...parsed.draft, listName: draft.listName })
    setShowIssues(true)
    setError(null)
  }

  async function save() {
    try {
      if (routine) await updateRoutine(routine.id, draft)
      else await createRoutine(draft)
      onClose()
    } catch (e) {
      setError(e instanceof TranslatableError ? e.key : 'error.saveFailed')
      setRevealCount((count) => count + 1)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (currentIssues.length > 0) return revealIssues()
    const incomplete = tabIssues.findIndex((issues) => issues.length > 0)
    if (incomplete === -1) return void save()
    goTo(incomplete)
    revealIssues()
  }

  function describeIssue({ key, path, values }: RoutineIssue): string {
    const message = t(key, values)
    // The path only helps to find the problem in the JSON.
    return isJson && path ? `${path}: ${message}` : message
  }

  /** Problem to show next to a field of the forms. */
  function getError(path: string): string | undefined {
    const issue = showIssues && currentIssues.find((candidate) => candidate.path === path)
    return issue ? t(issue.key, issue.values) : undefined
  }
  const nameError = getError('name')
  const showSummary = tab === BLOCKS_TAB && showIssues && currentIssues.length > 0

  return (
    // The bottom space keeps the save bar from covering the content.
    <Box component="form" ref={formRef} onSubmit={handleSubmit} noValidate sx={{ pb: 10 }}>
      <EditorTabs
        labels={TAB_LABELS}
        current={tab}
        onSelect={goTo}
      >
        {tab === DETAILS_TAB && (
          <Stack component="section" spacing={3}>
            <TextField
              label={t('routine.name')}
              value={draft.name}
              onChange={(e) => update({ name: e.target.value })}
              error={nameError !== undefined}
              helperText={nameError}
            />
            <TextField
              label={t('routine.description')}
              multiline
              minRows={3}
              value={draft.description}
              onChange={(e) => update({ description: e.target.value })}
            />
            <IntensityField
              value={draft.intensity}
              error={getError('intensity')}
              onChange={(intensity) => update({ intensity })}
            />
          </Stack>
        )}

        {tab === SCHEDULE_TAB && (
          <ScheduleFields
            schedule={draft.schedule}
            getError={getError}
            onChange={(schedule) => update({ schedule })}
          />
        )}

        {tab === BLOCKS_TAB && (
          <Stack spacing={2}>
            <FormControlLabel
              control={<Switch checked={isJson} onChange={(_, on) => handleModeChange(on)} />}
              label={t('editor.asJson')}
              labelPlacement="start"
              sx={{ alignSelf: 'flex-end', gap: 1, m: 0, minHeight: 48 }}
            />
            {isJson ? (
              <JsonField
                text={jsonText}
                hasError={showSummary}
                onChange={handleJsonChange}
                onFileLoaded={handleFileLoaded}
                onFileError={() => setError('error.fileReadFailed')}
              />
            ) : (
              <BlockEditor
                blocks={draft.blocks}
                issues={showIssues ? currentIssues : []}
                onChange={(blocks) => update({ blocks })}
              />
            )}
          </Stack>
        )}
      </EditorTabs>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {t(error)}
        </Alert>
      )}
      {showSummary && (
        <Alert severity="error" sx={{ mt: 2, overflowWrap: 'anywhere' }}>
          <Box component="ul" sx={{ m: 0, pl: 2 }}>
            {/* Without the paths, the same problem in several blocks reads once. */}
            {[...new Set(currentIssues.map(describeIssue))].map((message) => (
              <li key={message}>{message}</li>
            ))}
          </Box>
        </Alert>
      )}

      <Box
        sx={{
          position: 'fixed',
          insetInline: 0,
          bottom: 0,
          zIndex: 'appBar',
          pt: 1,
          pb: 'calc(env(safe-area-inset-bottom) + 8px)',
          pl: 'calc(env(safe-area-inset-left) + 16px)',
          pr: 'calc(env(safe-area-inset-right) + 16px)',
          bgcolor: 'roles.surfaceContainer',
        }}
      >
        <Button
          type="submit"
          variant="contained"
          sx={{ display: 'flex', width: '100%', maxWidth: 400, mx: 'auto' }}
        >
          {t('routine.save')}
        </Button>
      </Box>
    </Box>
  )
}
