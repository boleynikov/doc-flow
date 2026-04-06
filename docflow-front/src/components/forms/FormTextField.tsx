import {
  type Control,
  Controller,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { TextField, type TextFieldProps } from "@mui/material";

type FormTextFieldProps<T extends FieldValues> = {
  name: FieldPath<T>;
  control: Control<T>;
  label: string;
};

export const FormTextField = <T extends FieldValues>({
  name,
  control,
  label,
  ...props
}: FormTextFieldProps<T> & TextFieldProps) => {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          {...props}
          label={label}
          fullWidth
          error={!!error}
          helperText={error?.message}
          // Використання системного заокруглення 12px
          sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 }, ...props.sx }}
        />
      )}
    />
  );
};
