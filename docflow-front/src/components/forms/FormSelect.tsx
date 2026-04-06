import { type Control, Controller, type FieldPath, type FieldValues } from 'react-hook-form';
import { 
  FormControl, InputLabel, Select, OutlinedInput, 
  Box, Chip, MenuItem, FormHelperText 
} from '@mui/material';
import React from 'react';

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
}

export const FormSelect = <T extends FieldValues>({
  name,
  control,
  label,
  options,
  multiple = false,
  disabled
}: FormSelectProps<T>) => {
  const labelId = `${name}-label`;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <FormControl fullWidth error={!!error} disabled={disabled}>
          <InputLabel id={labelId}>{label}</InputLabel>
          <Select
            {...field}
            labelId={labelId}
            multiple={multiple}
            input={<OutlinedInput label={label} sx={{ borderRadius: 3 }} />}
            renderValue={(selected) => {
              // Рендер для множинного вибору
              if (multiple && Array.isArray(selected)) {
                return (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {/* Явно вказуємо тип для value, щоб уникнути помилки TS */}
                    {selected.map((value: string | number) => (
                      <Chip 
                        key={value} 
                        label={value} 
                        size="small" 
                        variant="outlined"
                        sx={{ 
                          borderRadius: 1.5, // 8-точкова система відступів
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
              // Повертаємо як ReactNode для поодинокого вибору
              return selected as React.ReactNode;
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
      )}
    />
  );
};