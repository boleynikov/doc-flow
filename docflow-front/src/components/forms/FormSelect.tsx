import {
  Box, Chip,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  Stack,
  Typography
} from '@mui/material';
import { type Control, Controller, type FieldPath, type FieldValues } from 'react-hook-form';

// Типізація для опцій вибору
interface SelectOption {
  value: string | number;
  label: string;
}

interface FormSelectProps<T extends FieldValues> {
  name: FieldPath<T>;
  control: Control<T>;
  label: string;
  options: SelectOption[] | string[];
  multiple?: boolean;
  disabled?: boolean;
  /** * Режим "тільки для читання", де значення виводиться як текст або Chip */
  readOnly?: boolean;
}

export const FormSelect = <T extends FieldValues>({
  name,
  control,
  label,
  options,
  multiple = false,
  disabled,
  readOnly
}: FormSelectProps<T>) => {
  const labelId = `${name}-label`;

  /** * Хелпер для пошуку текстової мітки за значенням */
  const getOptionLabel = (value: any) => {
    const found = options.find(opt => 
      typeof opt === 'string' ? opt === value : opt.value === value
    );
    if (typeof found === 'string') return found;
    return found?.label ?? value;
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        
        // --- РЕЖИМ READ-ONLY ---
        if (readOnly) {
          const isValueEmpty = multiple 
            ? !Array.isArray(field.value) || field.value.length === 0 
            : field.value === undefined || field.value === null || field.value === "";

          return (
            <Stack spacing={0.5} sx={{ py: 1 }}>
              <Typography 
                variant="caption" 
                sx={{ 
                  color: "text.secondary", 
                  fontWeight: 700, 
                  textTransform: "uppercase",
                  letterSpacing: "0.05em"
                }}
              >
                {label}
              </Typography>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, minHeight: '24px' }}>
                {isValueEmpty ? (
                  <Typography variant="body1" sx={{ fontWeight: 600, color: "text.disabled" }}>—</Typography>
                ) : multiple && Array.isArray(field.value) ? (
                  field.value.map((val: string | number) => (
                    <Chip 
                      key={val} 
                      label={getOptionLabel(val)} 
                      size="small" 
                      sx={{ fontWeight: 600, borderRadius: 1.5 }} 
                    />
                  ))
                ) : (
                  // Використовуємо кастомний "soft" стиль замість variant="soft"
                  <Chip 
                    label={getOptionLabel(field.value)} 
                    size="small"
                    sx={{ 
                      fontWeight: 700, 
                      borderRadius: 1.5, 
                      bgcolor: (theme) => theme.palette.mode === 'dark' 
                        ? 'rgba(37, 99, 235, 0.16)' 
                        : 'rgba(37, 99, 235, 0.08)', 
                      color: 'primary.main', 
                      border: 'none',
                    }} 
                  />
                )}
              </Box>
            </Stack>
          );
        }

        // --- СТАНДАРТНИЙ РЕЖИМ РЕДАГУВАННЯ ---
        return (
          <FormControl fullWidth error={!!error} disabled={disabled}>
            <InputLabel id={labelId}>{label}</InputLabel>
            <Select
              {...field}
              labelId={labelId}
              multiple={multiple}
              input={<OutlinedInput label={label} sx={{ borderRadius: 3 }} />}
              renderValue={(selected) => {
                if (multiple && Array.isArray(selected)) {
                  return (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value: string | number) => (
                        <Chip 
                          key={value} 
                          label={getOptionLabel(value)} 
                          size="small" 
                          variant="outlined"
                          sx={{ 
                            borderRadius: 1.5, 
                            bgcolor: 'primary.light', 
                            color: 'primary.main', 
                            border: 'none', 
                            fontWeight: 600 
                          }} 
                        />
                      ))}
                    </Box>
                  );
                }
                return getOptionLabel(selected);
              }}
            >
              {options.map((option) => {
                const value = typeof option === 'string' ? option : option.value;
                const text = typeof option === 'string' ? option : option.label;
                return (
                  <MenuItem 
                    key={value} 
                    value={value} 
                    sx={{ borderRadius: 1.5, mx: 1, my: 0.5 }}
                  >
                    {text}
                  </MenuItem>
                );
              })}
            </Select>
            {error && <FormHelperText>{error.message}</FormHelperText>}
          </FormControl>
        );
      }}
    />
  );
};