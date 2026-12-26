import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import UploadFileIcon from '@mui/icons-material/UploadFile'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { useRef, useState, type ChangeEvent } from 'react'
import { useLanguage } from '../languages/language.ts'
import { DEFAULT_LIST, type RoutineDraft } from './routine.ts'
import { toRoutineJson } from './routineJson.ts'
import { createDefaultSchedule } from './schedule.ts'

const MONOSPACE = 'ui-monospace, monospace'

interface Props {
  text: string
  hasError: boolean
  onChange: (text: string) => void
  onFileLoaded: (text: string) => void
  onFileError: () => void
}

/** Text editor for the JSON of a routine, which can also be loaded from a file. */
export function JsonField({ text, hasError, onChange, onFileLoaded, onFileError }: Props) {
  const { t } = useLanguage()
  const fileRef = useRef<HTMLInputElement>(null)
  const [exampleSchedule] = useState(() => createDefaultSchedule(new Date()))

  const example: RoutineDraft = {
    name: t('json.exampleRoutine'),
    description: '',
    intensity: 7,
    schedule: { ...exampleSchedule, weekdays: ['MO', 'TH'] },
    blocks: [
      {
        type: 'repeat',
        times: 3,
        children: [
          {
            type: 'repts',
            name: t('json.exampleRepts'),
            description: '',
            notes: '',
            weight: 20,
            weightUnit: 'kg',
            minAmount: 10,
            maxAmount: 15,
          },
          { type: 'rest', notes: '', durationSeconds: 60 },
        ],
      },
      {
        type: 'countdown',
        name: t('json.exampleCountdown'),
        description: '',
        notes: '',
        weight: 0,
        weightUnit: 'kg',
        durationSeconds: 30,
      },
    ],
    listName: DEFAULT_LIST,
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    try {
      onFileLoaded(await file.text())
    } catch {
      onFileError()
    } finally {
      // Allows loading the same file again after correcting it.
      input.value = ''
    }
  }

  return (
    <Stack component="section" spacing={2}>
      {/* The browser writes its own texts on a file field, so it is hidden behind our button. */}
      <Button
        variant="tonal"
        startIcon={<UploadFileIcon />}
        onClick={() => fileRef.current?.click()}
        sx={{ alignSelf: 'flex-start' }}
      >
        {t('json.file')}
      </Button>
      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={handleFile}
      />
      <TextField
        label={t('json.text')}
        multiline
        rows={16}
        error={hasError}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        slotProps={{
          htmlInput: { spellCheck: false, autoCapitalize: 'off', autoCorrect: 'off' },
          input: { sx: { '& textarea': { fontFamily: MONOSPACE, letterSpacing: 0 } } },
        }}
      />
      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>{t('json.example')}</AccordionSummary>
        <AccordionDetails>
          <Box
            component="pre"
            sx={{ m: 0, overflowX: 'auto', fontFamily: MONOSPACE, fontSize: '0.875rem' }}
          >
            {toRoutineJson(example)}
          </Box>
        </AccordionDetails>
      </Accordion>
    </Stack>
  )
}
