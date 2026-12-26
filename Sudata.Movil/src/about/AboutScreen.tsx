import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { ExerciseDataCredit } from '../exercises/ExerciseDataCredit.tsx'
import { useLanguage } from '../languages/language.ts'

/** What the app is, and who made what it uses. */
export function AboutScreen() {
  const { t } = useLanguage()

  return (
    <Stack spacing={3} sx={{ overflowWrap: 'anywhere' }}>
      <Stack spacing={1}>
        <Typography variant="h2">{t('app.name')}</Typography>
        <Typography color="textSecondary">{t('about.description')}</Typography>
      </Stack>

      <Stack component="section" spacing={1.5}>
        <Typography variant="h2">{t('about.acknowledgements')}</Typography>
        <Card>
          <CardContent>
            <Stack spacing={1}>
              <ExerciseDataCredit />
              <Typography variant="body2">{t('about.exerciseUse')}</Typography>
              <Typography variant="body2" color="textSecondary">
                {t('about.copyright')}
              </Typography>
            </Stack>
          </CardContent>
        </Card>
        <Typography variant="body2" color="textSecondary">
          {t('about.disclaimer')}
        </Typography>
      </Stack>
    </Stack>
  )
}
