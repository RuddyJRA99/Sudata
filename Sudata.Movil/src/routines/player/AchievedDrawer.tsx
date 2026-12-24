import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { useId } from 'react'
import { useLanguage } from '../../languages/language.ts'

interface Props {
  open: boolean
  value: number
  onChange: (value: number) => void
  onSave: () => void
  /** Goes back to the set without recording it. */
  onClose: () => void
}

/** Asks how many repetitions were really done. */
export function AchievedDrawer({ open, value, onChange, onSave, onClose }: Props) {
  const { t } = useLanguage()
  const titleId = useId()
  const stepButton = { width: 64, height: 64, bgcolor: 'roles.surfaceContainerHighest' }

  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          role: 'dialog',
          'aria-labelledby': titleId,
          sx: {
            maxWidth: 600,
            mx: 'auto',
            maxHeight: '100dvh',
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            px: 3,
            pt: 2,
            pb: 'calc(env(safe-area-inset-bottom) + 16px)',
            gap: 1.5,
            textAlign: 'center',
          },
        },
      }}
    >
      <Typography id={titleId} variant="h2">
        {t('player.howMany')}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: { xs: 1.5, sm: 3 } }}>
        <IconButton
          aria-label={t('player.fewer')}
          disabled={value === 0}
          onClick={() => onChange(value - 1)}
          sx={stepButton}
        >
          <RemoveIcon fontSize="large" />
        </IconButton>
        <Typography
          component="output"
          sx={{
            minWidth: '2ch',
            fontSize: 'clamp(3rem, min(18dvh, 22vw), 6rem)',
            lineHeight: 1.1,
            fontWeight: 300,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {value}
        </Typography>
        <IconButton aria-label={t('player.more')} onClick={() => onChange(value + 1)} sx={stepButton}>
          <AddIcon fontSize="large" />
        </IconButton>
      </Box>
      <Button
        onClick={onSave}
        sx={{
          minHeight: 56,
          flexShrink: 0,
          fontSize: '1rem',
          bgcolor: 'event.repts.main',
          color: 'event.repts.onMain',
          '&:hover': { bgcolor: 'event.repts.main' },
        }}
      >
        {t('player.saveReps')}
      </Button>
    </Drawer>
  )
}
