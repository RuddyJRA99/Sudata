import AddIcon from '@mui/icons-material/Add'
import RemoveIcon from '@mui/icons-material/Remove'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import { useLanguage } from '../../languages/language.ts'
import { MAX_TIMES, type RepeatBlock } from '../routine.ts'
import { BlockIcon } from './BlockIcon.tsx'

interface Props {
  block: RepeatBlock
  errors: string[]
  menu: ReactNode
  onTimesChange: (times: number) => void
  /** The blocks inside. */
  children: ReactNode
}

/** Container of the blocks that are performed several times. */
export function RepeatCard({ block, errors, menu, onTimesChange, children }: Props) {
  const { t } = useLanguage()
  const { times } = block

  return (
    <Box
      component="section"
      aria-label={t('blocks.repeat')}
      sx={{
        border: 2,
        borderRadius: 3,
        borderColor: errors.length > 0 ? 'error.main' : 'primary.main',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', pl: 1, bgcolor: 'roles.primaryContainer' }}>
        <BlockIcon type="repeat" />
        <Typography
          variant="h3"
          component="h3"
          noWrap
          sx={{ flex: 1, minWidth: 0, pl: 1, color: 'roles.onPrimaryContainer' }}
        >
          {t('blocks.repeat')}
        </Typography>
        <IconButton
          aria-label={t('blocks.fewer')}
          disabled={!(times > 1)}
          onClick={() => onTimesChange(times - 1)}
        >
          <RemoveIcon />
        </IconButton>
        <Typography
          component="output"
          variant="h2"
          aria-label={t('blocks.times')}
          sx={{ minWidth: '2ch', textAlign: 'center', color: 'roles.onPrimaryContainer' }}
        >
          {times}
        </Typography>
        <IconButton
          aria-label={t('blocks.more')}
          disabled={!(times < MAX_TIMES)}
          onClick={() => onTimesChange(times + 1)}
        >
          <AddIcon />
        </IconButton>
        {menu}
      </Box>
      <Box sx={{ p: 1 }}>
        {errors.map((error) => (
          <Typography key={error} variant="body2" color="error" sx={{ pb: 1 }}>
            {error}
          </Typography>
        ))}
        {children}
      </Box>
    </Box>
  )
}
