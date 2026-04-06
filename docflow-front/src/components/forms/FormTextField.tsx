import { Stack, TextField, type TextFieldProps, Typography } from "@mui/material";
import {
  type Control,
  Controller,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

type FormTextFieldProps<T extends FieldValues> = {
  name: FieldPath<T>;
  control: Control<T>;
  label: string;
  /** * Режим "тільки для читання", де значення виводиться як текст */
  readOnly?: boolean;
};

export const FormTextField = <T extends FieldValues>({
  name,
  control,
  label,
  readOnly,
  ...props
}: FormTextFieldProps<T> & TextFieldProps) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        // Якщо увімкнено readOnly — рендеримо чистий текст
        if (readOnly) {
          return (
            <Stack spacing={0.5} sx={{ py: 1, ...props.sx }}>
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
              <Typography 
                variant="body1" 
                sx={{ 
                  fontWeight: 600, 
                  color: "text.primary",
                  minHeight: "24px" // Щоб не "стрибав" лейаут при порожніх даних
                }}
              >
                {field.value || "—"} 
              </Typography>
            </Stack>
          );
        }

        // Стандартний режим інпуту
        return (
          <TextField
            {...field}
            {...props}
            label={label}
            fullWidth
            error={!!error}
            helperText={error?.message}
            sx={{ 
              "& .MuiOutlinedInput-root": { borderRadius: 3 }, 
              ...props.sx 
            }}
          />
        );
      }}
    />
  );
};