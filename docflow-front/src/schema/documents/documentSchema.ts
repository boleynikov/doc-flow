import { z } from "zod";

/** * Enum для статусів документа
 * Використовуємо рядковий enum для зручного збереження в БД та читання в API
 */
export enum DocumentStatus {
  Created = "Створено",
  ProcessedAI = "Оброблено AI",
  ManagerReview = "Перевірка керівника",
  LegalApproval = "Затвердження юриста",
  Completed = "Виконано"
}

/** * Масив значень для використання в UI (Select, Chips) */
export const DOCUMENT_STATUS_LIST = Object.values(DocumentStatus);

export const documentSchema = z.object({
  title: z.string().min(3, "Назва занадто коротка"),
  company: z.string().min(2, "Вкажіть компанію"),
  counterparty: z.string().min(2, "Вкажіть контрагента"),
  // Переконайтеся, що приводите значення до числа, якщо воно приходить як рядок з форми
  amount: z.number().min(0, "Сума не може бути від'ємною"),
  paymentDetails: z.string().min(5, "Деталі оплати занадто короткі"),
  // Використовуємо z.nativeEnum для повної типізації з TypeScript Enum
  status: z.nativeEnum(DocumentStatus),
});

export type DocumentFormData = z.infer<typeof documentSchema>;