import { z } from "zod";

export const AVAILABLE_ROLES = ["Адміністратор", "Менеджер"] as const;

// Базова схема для додавання
export const addUserSchema = z.object({
  username: z
    .string()
    .min(3, "Логін має містити мінімум 3 символи")
    .max(20, "Логін занадто довгий"),
  password: z.string().min(2, "Пароль має містити мінімум 2 символів"),
  roles: z.array(z.string()).min(1, "Оберіть хоча б одну роль"),
});

/** * Схема для редагування
 * Використовуємо .omit(), щоб виключити пароль, зберігаючи правила для інших полів.
 */
export const editUserSchema = addUserSchema.omit({ password: true });

export type AddUserFormData = z.infer<typeof addUserSchema>;
export type EditUserFormData = z.infer<typeof editUserSchema>;