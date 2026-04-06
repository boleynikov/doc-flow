import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
    Zoom
} from '@mui/material';
import { type TransitionProps } from '@mui/material/transitions';
import React from 'react';

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement<any, any> },
  ref: React.Ref<unknown>,
) {
  return <Zoom ref={ref} {...props} timeout={300} />;
});

type Props = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  isPending?: boolean;
}

export const DeleteConfirmDialog = ({ 
  open, onClose, onConfirm, title, description, isPending 
}: Props) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      PaperProps={{
        sx: { borderRadius: 4, p: 1, maxWidth: 400 }
      }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2, fontWeight: 800 }}>
        <Box sx={{ 
          bgcolor: 'error.light', 
          color: 'error.main', 
          p: 1, 
          borderRadius: 2, 
          display: 'flex' 
        }}>
          <WarningAmberRoundedIcon />
        </Box>
        {title}
      </DialogTitle>
      
      <DialogContent>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
          {description}
        </Typography>
      </DialogContent>
      
      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button 
          onClick={onClose} 
          variant="text" 
          color="inherit" 
          sx={{ borderRadius: 2, fontWeight: 600 }}
        >
          Скасувати
        </Button>
        <Button 
          onClick={onConfirm} 
          variant="contained" 
          color="error"
          disabled={isPending}
          sx={{ 
            borderRadius: 2, 
            px: 3, 
            fontWeight: 700,
            boxShadow: '0 4px 6px -1px rgba(239, 68, 68, 0.2)'
          }}
        >
          {isPending ? 'Видалення...' : 'Видалити'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};