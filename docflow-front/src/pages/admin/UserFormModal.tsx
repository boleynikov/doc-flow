import React, { useEffect } from 'react';
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Button, 
  Stack, 
  Zoom 
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { type TransitionProps } from '@mui/material/transitions';

// Імпорт системних констант та схем
import { 
  AVAILABLE_ROLES, 
  addUserSchema, 
  editUserSchema, 
  type AddUserFormData 
} from '../../schema/users/addUserSchema';
import { FormTextField } from '../../components/forms/FormTextField';
import { FormSelect } from '../../components/forms/FormSelect';

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement<any, any> },
  ref: React.Ref<unknown>,
) {
  return <Zoom ref={ref} {...props} timeout={400} />;
});

type UserFormModalProps = {
  open: boolean;
  onClose: () => void;
  anchorEl: HTMLElement | null;
  initialData?: AddUserFormData | null;
  // Використовуємо partial, бо при редагуванні пароля не буде
  onSubmit: (data: any) => void; 
  isPending: boolean;
  title: string;
}

export const UserFormModal = ({ 
  open, 
  onClose, 
  anchorEl, 
  initialData, 
  onSubmit, 
  isPending, 
  title 
}: UserFormModalProps) => {

  /** * Визначаємо активну схему */
  const resolverSchema = initialData ? editUserSchema : addUserSchema;

  const { control, handleSubmit, reset } = useForm<AddUserFormData>({
    /** * Використовуємо 'as any', щоб обійти сувору перевірку сумісності схем.
     * Це безпечно, оскільки ми динамічно керуємо рендерингом полів.
     */
    resolver: zodResolver(resolverSchema) as any,
    defaultValues: { username: '', password: '', roles: [] }
  });

  useEffect(() => {
    if (initialData) {
      reset({ ...initialData, password: '' }); 
    } else {
      reset({ username: '', password: '', roles: [] });
    }
  }, [initialData, reset, open]);

  const origin = anchorEl 
    ? `${anchorEl.getBoundingClientRect().left + anchorEl.offsetWidth / 2}px ${anchorEl.getBoundingClientRect().top + anchorEl.offsetHeight / 2}px`
    : 'center center';

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      TransitionComponent={Transition}
      TransitionProps={{ style: { transformOrigin: origin } } as any}
      fullWidth 
      maxWidth="xs" 
      PaperProps={{ 
        sx: { 
          borderRadius: 4, 
          p: 1, 
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          backgroundImage: 'none'
        } 
      }}
    >
      <DialogTitle sx={{ fontWeight: 800, fontSize: '1.5rem', letterSpacing: '-0.02em' }}>
        {title}
      </DialogTitle>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <FormTextField 
              name="username" 
              control={control} 
              label="Логін" 
              disabled={isPending || !!initialData} 
            />

            {!initialData && (
              <FormTextField 
                name="password" 
                control={control} 
                label="Пароль" 
                type="password" 
                disabled={isPending} 
              />
            )}

            <FormSelect 
              name="roles" 
              control={control} 
              label="Ролі" 
              options={AVAILABLE_ROLES as unknown as string[]} 
              multiple 
              disabled={isPending} 
            />
          </Stack>
        </DialogContent>
        
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={onClose} color="inherit" sx={{ borderRadius: 2, fontWeight: 600 }}>
            Скасувати
          </Button>
          <Button 
            type="submit"
            variant="contained" 
            disabled={isPending}
            sx={{ 
              borderRadius: 3, 
              px: 4, 
              py: 1, 
              fontWeight: 700,
              boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)' 
            }}
          >
            {isPending ? 'Збереження...' : (initialData ? 'Оновити' : 'Створити')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};