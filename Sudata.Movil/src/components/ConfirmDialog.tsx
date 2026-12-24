import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import { useId } from 'react'
import { useLanguage } from '../languages/language.ts'

interface Props {
  open: boolean
  title: string
  message: string
  confirmLabel: string
  /** The action deletes something. */
  destructive?: boolean
  onConfirm: () => void
  onClose: () => void
}

/** Asks for confirmation before an important action. */
export function ConfirmDialog(props: Props) {
  const { open, title, message, confirmLabel, destructive = true, onConfirm, onClose } = props
  const { t } = useLanguage()
  const id = useId()

  return (
    <Dialog
      open={open}
      onClose={onClose}
      role="alertdialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-message`}
    >
      <DialogTitle id={`${id}-title`}>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText id={`${id}-message`} sx={{ overflowWrap: 'anywhere' }}>
          {message}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button autoFocus onClick={onClose}>
          {t('dialog.cancel')}
        </Button>
        <Button color={destructive ? 'error' : 'primary'} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
