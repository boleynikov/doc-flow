import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Grid,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Typography,
  Zoom,
  type Theme,
} from "@mui/material";
import { type TransitionProps } from "@mui/material/transitions";
import React, { useEffect, useRef, useState } from "react";
import Draggable from "react-draggable";
import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";

import { FormSelect } from "../../components/forms/FormSelect";
import { FormTextField } from "../../components/forms/FormTextField";
import {
  DOCUMENT_STATUS_LIST,
  documentSchema,
  DocumentStatus,
  type DocumentFormData,
} from "../../schema/documents/documentSchema";

import api from "../../api/api";
import { API_ENDPOINTS } from "../../api/endpoints";
import { AttachedFileCard } from "../../components/Attachment";
import { FileDropZone } from "../../components/FileDropZone";
import { useSnack } from "../../store/SnackbarProvider";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../store/AuthContext";

/** * macOS-style Zoom анімація */
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & { children: React.ReactElement<any, any> },
  ref: React.Ref<unknown>,
) {
  return <Zoom ref={ref} {...props} timeout={400} />;
});

export const DocumentFormModal = ({
  open,
  onClose,
  anchorEl,
  initialData,
  onSubmit,
  isPending,
  title,
  setEditData,
}: any) => {
  const queryClient = useQueryClient();
  const snack = useSnack();
  const { hasPermission } = useAuth();
  const editPermission = hasPermission("docs.edit");

  const readOnly = !editPermission;

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  // Стан для метаданих файлу (ID та ім'я для картки файлу)
  const [fileInfo, setFileInfo] = useState<{ id: string; name: string } | null>(
    null,
  );

  // Реф для Draggable, щоб уникнути помилки findDOMNode у React 18
  const nodeRef = useRef(null);

  const { control, handleSubmit, reset, setValue, watch } =
    useForm<DocumentFormData>({
      resolver: zodResolver(documentSchema) as any,
      defaultValues: {
        status: DocumentStatus.Created,
        amount: 0,
        title: "",
        company: "",
        counterparty: "",
        paymentDetails: "",
      },
    });

  const currentStatus = watch("status");
  const activeStep = DOCUMENT_STATUS_LIST.indexOf(
    currentStatus as DocumentStatus,
  );

  // Динамічний центр анімації Zoom
  const origin = anchorEl
    ? `${anchorEl.getBoundingClientRect().left + anchorEl.offsetWidth / 2}px ${anchorEl.getBoundingClientRect().top + anchorEl.offsetHeight / 2}px`
    : "center center";

  /** * Кастомний PaperComponent з підтримкою nodeRef для Draggable */
  const DraggablePaper = (paperProps: any) => (
    <Draggable
      nodeRef={nodeRef}
      handle="#draggable-dialog-title"
      cancel={'[class*="MuiDialogContent-root"]'}
    >
      <Paper {...paperProps} ref={nodeRef} />
    </Draggable>
  );

  useEffect(() => {
    if (open && initialData?.id) {
      setSearchParams({ docId: initialData.id });
    } else if (!open && searchParams.has("docId")) {
      const newParams = new URLSearchParams(searchParams);
      newParams.delete("docId");
      setSearchParams(newParams);
    }
  }, [open]);

  // Скидання форми та оновлення даних файлу при відкритті
  useEffect(() => {
    if (open) {
      reset(initialData || { status: DocumentStatus.Created, amount: 0 });
      if (initialData?.id) {
        setFileInfo({ id: initialData.id, name: initialData.fileName });
      } else {
        setFileInfo(null);
      }
    }
  }, [initialData, open, reset]);

  /** * Магічне завантаження та AI-аналіз */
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

      // Предзаповнення полів форми даними від Phi-3.5
      setValue("title", data.title);
      setValue("company", data.company);
      setValue("counterparty", data.counterparty);
      setValue("amount", data.amount);
      setValue("paymentDetails", data.paymentDetails);
      setValue("status", DocumentStatus.ProcessedAI);

      setEditData(data);

      // Оновлюємо віджет файлу
      setFileInfo({ id: data.id, name: data.fileName });

      snack.success("AI успішно розпізнав дані!");
    } catch (err) {
      snack.error("AI не зміг прочитати цей файл");
    } finally {
      setIsAnalyzing(false);
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DOCUMENTS.BASE],
      });
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      TransitionProps={{ style: { transformOrigin: origin } } as any}
      PaperComponent={DraggablePaper}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: {
          borderRadius: 4,
          overflow: "hidden",
          boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)",
          backgroundImage: "none",
        },
      }}
    >
      {/* Рухомий заголовок (Handle) */}
      <Box
        id="draggable-dialog-title"
        sx={{
          cursor: "move",
          p: 2,
          bgcolor: "action.hover",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            {title}
          </Typography>
          {!initialData && (
            <FileDropZone onUpload={handleAiUpload} isAnalyzing={isAnalyzing} />
          )}
        </Stack>
      </Box>

      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent sx={{ p: 0 }}>
          <Grid container>
            {/* ЛІВА ПАНЕЛЬ: ФОРМА */}
            <Grid
              size={{ xs: 12, md: 8 }}
              sx={{ p: 3, borderRight: "1px solid", borderColor: "divider" }}
            >
              <Stack spacing={2.5}>
                <FormTextField
                  name="title"
                  control={control}
                  label="Назва документа"
                  disabled={isAnalyzing}
                  readOnly={readOnly}
                />
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6 }}>
                    <FormTextField
                      name="company"
                      control={control}
                      label="Компанія"
                      disabled={isAnalyzing}
                      readOnly={readOnly}
                    />
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <FormTextField
                      name="counterparty"
                      control={control}
                      label="Контрагент"
                      disabled={isAnalyzing}
                      readOnly={readOnly}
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
                      disabled={isAnalyzing}
                      readOnly={readOnly}
                    />
                  </Grid>
                  <Grid size={{ xs: 6 }}>
                    <FormSelect
                      name="status"
                      control={control}
                      label="Статус"
                      options={DOCUMENT_STATUS_LIST}
                      disabled={isAnalyzing}
                      readOnly={readOnly}
                    />
                  </Grid>
                </Grid>
                <FormTextField
                  name="paymentDetails"
                  control={control}
                  label="Деталі оплати"
                  multiline
                  rows={3}
                  disabled={isAnalyzing}
                  readOnly={readOnly}
                />

                {fileInfo?.name && (
                  <AttachedFileCard id={fileInfo.id} fileName={fileInfo.name} />
                )}
              </Stack>
            </Grid>

            {/* ПРАВА ПАНЕЛЬ: АДАПТИВНИЙ СТЕППЕР */}
            <Grid
              size={{ xs: 12, md: 4 }}
              sx={{
                bgcolor: (theme: Theme) =>
                  theme.palette.mode === "dark"
                    ? "rgba(255, 255, 255, 0.03)"
                    : "grey.50",
                p: 3,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Typography
                variant="overline"
                sx={{
                  fontWeight: 800,
                  color: "text.secondary",
                  mb: 3,
                  display: "block",
                  letterSpacing: "0.1em",
                }}
              >
                Етапи опрацювання
              </Typography>

              <Stepper
                activeStep={activeStep}
                orientation="vertical"
                sx={{
                  "& .MuiStepLabel-label": {
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    color: "text.primary",
                  },
                  "& .MuiStepIcon-root": {
                    color: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(255, 255, 255, 0.2)"
                        : "rgba(0, 0, 0, 0.2)",
                  },
                  "& .MuiStepIcon-root.Mui-active": {
                    color: "primary.main",
                    filter: (theme) =>
                      theme.palette.mode === "dark"
                        ? "drop-shadow(0 0 4px rgba(37, 99, 235, 0.4))"
                        : "none",
                  },
                  "& .MuiStepIcon-root.Mui-completed": {
                    color: "success.main",
                  },
                  "& .MuiStepConnector-line": {
                    borderColor: "divider",
                    minHeight: "24px",
                  },
                }}
              >
                {DOCUMENT_STATUS_LIST.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              <Box sx={{ mt: "auto", pt: 4 }}>
                <Typography
                  variant="caption"
                  sx={{ color: "text.disabled", fontStyle: "italic" }}
                >
                  * Статус змінюється автоматично при переході документа на
                  наступний етап.
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions
          sx={{
            p: 2,
            bgcolor: "action.hover",
            borderTop: "1px solid",
            borderColor: "divider",
          }}
        >
          <Button onClick={onClose} color="inherit" sx={{ fontWeight: 600 }}>
            Скасувати
          </Button>
          {editPermission && (
            <Button
              type="submit"
              variant="contained"
              disabled={isPending || isAnalyzing}
              sx={{ borderRadius: 2, px: 4, fontWeight: 700 }}
            >
              {isPending
                ? "Збереження..."
                : initialData
                  ? "Оновити"
                  : "Зберегти"}
            </Button>
          )}
        </DialogActions>
      </form>
    </Dialog>
  );
};
