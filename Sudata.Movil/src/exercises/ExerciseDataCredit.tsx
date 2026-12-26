import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { useLanguage } from '../languages/language.ts'

/** The license of the exercise data requires this link to be visible: do not remove it. */
export function ExerciseDataCredit() {
  const { t } = useLanguage()
  return (
    <Typography>
      <Link
        href="https://repdb.co"
        target="_blank"
        rel="noopener noreferrer"
        sx={{ display: 'inline-flex', alignItems: 'center', minHeight: 44 }}
      >
        {t('credits.exerciseData')}
      </Link>
    </Typography>
  )
}
