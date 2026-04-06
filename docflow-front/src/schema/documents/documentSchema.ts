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
  title: z.string().min(3, "Назва документа обов'язкова (мін. 3 символи)"),
  company: z.string().min(2, "Вкажіть компанію"),
  counterparty: z.string().min(2, "Вкажіть контрагента"),
  
  amount: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? undefined : Number(val)), 
    z.number({ error: "Вкажіть суму" }).min(0.01, "Сума має бути більшою за 0")
  ),
  
  paymentDetails: z.string().min(5, "Деталі оплати занадто короткі"),
  status: z.nativeEnum(DocumentStatus),
});

export type DocumentFormData = {
  title: string;
  company: string;
  counterparty: string;
  amount: number;
  paymentDetails: string;
  status: DocumentStatus;
};