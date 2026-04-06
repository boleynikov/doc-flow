import React, { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  Zoom,
} from "@mui/material";
import { type TransitionProps } from "@mui/material/transitions";
import { useForm } from "react-hook-form";

import { FormSelect } from "../../components/forms/FormSelect";
import { FormTextField } from "../../components/forms/FormTextField";
import {
  DocumentStatus, // Наш новий Enum
  DOCUMENT_STATUS_LIST, // Список для Select
  documentSchema,
  type DocumentFormData,
} from "../../schema/documents/documentSchema";

import api from "../../api/api";
import { API_ENDPOINTS } from "../../api/endpoints";
import { FileDropZone } from "../../components/FileDropZone";
import { useSnack } from "../../store/SnackbarProvider";
import { useQueryClient } from "@tanstack/react-query";

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement<any, any> },
  ref: React.Ref<unknown>,
) {
  return <Zoom ref={ref} {...props} timeout={400} />;
});

type DocumentFormModalProps = {
  open: boolean;
  onClose: () => void;
  anchorEl: HTMLElement | null;
  initialData?: any;
  onSubmit: (data: DocumentFormData) => void;
  isPending: boolean;
  title: string;
};

export const DocumentFormModal = ({
  open,
  onClose,
  anchorEl,
  initialData,
  onSubmit,
  isPending,
  title,
}: DocumentFormModalProps) => {
  const snack = useSnack();
  const queryClient = useQueryClient();
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Виносимо дефолтні значення, щоб не дублювати
  const defaultValues: DocumentFormData = {
    title: "",
    company: "",
    counterparty: "",
    amount: 0,
    paymentDetails: "",
    status: DocumentStatus.Created,
  };

  const { control, handleSubmit, reset, setValue } = useForm<DocumentFormData>({
    resolver: zodResolver(documentSchema),
    defaultValues,
  });

  useEffect(() => {
    if (open) {
      reset(initialData || defaultValues);
    }
  }, [initialData, open, reset]);

  const origin = anchorEl
    ? `${anchorEl.getBoundingClientRect().left + anchorEl.offsetWidth / 2}px ${anchorEl.getBoundingClientRect().top + anchorEl.offsetHeight / 2}px`
    : "center center";

  const handleAiUpload = async (file: File) => {
    setIsAnalyzing(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const { data } = await api.post(
        API_ENDPOINTS.DOCUMENTS.UPLOAD_AND_ANALYZE,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      
      setValue("title", data.title);
      setValue("company", data.company);
      setValue("counterparty", data.counterparty);
      setValue("amount", data.amount);
      setValue("paymentDetails", data.paymentDetails);
      // Після обробки AI можна автоматично ставити статус ProcessedAI
      setValue("status", DocumentStatus.ProcessedAI);
      
      snack.success("AI успішно розпізнав дані!");
    } catch (err) {
      snack.error("AI не зміг прочитати цей файл");
    } finally {
      setIsAnalyzing(false);
      queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.DOCUMENTS.BASE] });
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      TransitionProps={{ style: { transformOrigin: origin } } as any}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: 4,
          p: 1,
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          backgroundImage: "none",
        },
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", pr: 3, pt: 1 }}>
        <DialogTitle sx={{ fontWeight: 800, fontSize: "1.5rem", letterSpacing: "-0.02em" }}>
          {title}
        </DialogTitle>
        {!initialData && (
          <FileDropZone onUpload={handleAiUpload} isAnalyzing={isAnalyzing} />
        )}
      </Box>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Stack spacing={2.5}>
            <FormTextField
              name="title"
              control={control}
              label="Назва документа"
              disabled={isPending || isAnalyzing}
            />
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <FormTextField
                  name="company"
                  control={control}
                  label="Компанія"
                  disabled={isPending || isAnalyzing}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <FormTextField
                  name="counterparty"
                  control={control}
                  label="Контрагент"
                  disabled={isPending || isAnalyzing}
                />
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <FormTextField
                  name="amount"
                  control={control}
                  label="Сума"
                  type="number"
                  disabled={isPending || isAnalyzing}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <FormSelect
                  name="status"
                  control={control}
                  label="Статус"
                  options={DOCUMENT_STATUS_LIST} // Наш масив з enum значень
                  disabled={isPending || isAnalyzing}
                />
              </Grid>
            </Grid>
            <FormTextField
              name="paymentDetails"
              control={control}
              label="Деталі оплати"
              multiline
              rows={3}
              disabled={isPending || isAnalyzing}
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
            disabled={isPending || isAnalyzing}
            sx={{
              borderRadius: 3,
              px: 4,
              fontWeight: 700,
              boxShadow: "0 4px 6px -1px rgba(37, 99, 235, 0.2)",
            }}
          >
            {isPending ? "Збереження..." : initialData ? "Оновити" : "Зберегти"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};