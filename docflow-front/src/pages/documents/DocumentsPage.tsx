import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import EditIcon from "@mui/icons-material/Edit";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../api/api";
import { API_ENDPOINTS } from "../../api/endpoints";
import { DeleteConfirmDialog } from "../../components/common/DeleteConfirmDialog";
import { type DocumentFormData } from "../../schema/documents/documentSchema";
import { useSnack } from "../../store/SnackbarProvider";
import { getFileTypeConfig } from "../../utils/fileUtils";
import { DocumentFormModal } from "./DocumentFormModal";
import { useAuth } from "../../store/AuthContext";

type DocumentData = DocumentFormData & {
  id: string;
  fileName: string;
  createdAt: string;
};

const columnHelper = createColumnHelper<DocumentData>();

// Мапа кольорів для статусів
const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  Створено: { bg: "#EEF2FF", text: "#4F46E5" }, // Indigo
  "Оброблено AI": { bg: "#daa820", text: "#e6e5ff" }, // Indigo
  "Перевірка керівника": { bg: "#FFF7ED", text: "#EA580C" }, // Orange
  "Затвердження юриста": { bg: "#F0F9FF", text: "#0284C7" }, // Sky
  Виконано: { bg: "#F0FDF4", text: "#16A34A" }, // Green
};

export const DocumentsPage = () => {
  const queryClient = useQueryClient();
  const snack = useSnack();
  const theme = useTheme();
  const { hasPermission } = useAuth();
  const deletePermission = hasPermission("docs.edit");
  const readPermission = hasPermission("docs.read");

  const [searchParams] = useSearchParams();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [editData, setEditData] = useState<DocumentData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [docToDelete, setDocToDelete] = useState<DocumentData | null>(null);

  const docIdFromUrl = searchParams.get("docId");

  // Фечінг документів
  const { data: documents = [], isLoading } = useQuery({
    queryKey: [API_ENDPOINTS.DOCUMENTS.BASE],
    queryFn: async () => {
      const { data } = await api.get(API_ENDPOINTS.DOCUMENTS.BASE);
      return data as DocumentData[];
    },
  });

  useEffect(() => {
    if (docIdFromUrl && documents.length > 0) {
      const doc = documents.find((d: any) => d.id === docIdFromUrl);
      if (doc) {
        setEditData(doc);
        setIsModalOpen(true);
      }
    }
  }, [docIdFromUrl, documents]);

  // Мутації
  const { mutate: upsertDoc, isPending: isSaving } = useMutation({
    mutationFn: (data: DocumentFormData) =>
      editData
        ? api.put(API_ENDPOINTS.DOCUMENTS.BY_ID(editData.id), data)
        : api.post(API_ENDPOINTS.DOCUMENTS.BASE, data),
    onSuccess: () => {
      handleCloseModal();
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DOCUMENTS.BASE],
      });
      snack.success(editData ? "Оновлено" : "Створено");
    },
    onError: () => snack.error("Помилка збереження"),
  });

  const { mutate: deleteDoc, isPending: isDeleting } = useMutation({
    mutationFn: (id: string) => api.delete(API_ENDPOINTS.DOCUMENTS.BY_ID(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [API_ENDPOINTS.DOCUMENTS.BASE],
      });
      snack.success("Документ видалено");
      setDocToDelete(null);
    },
  });

  const handleOpenAdd = (event: React.MouseEvent<HTMLElement>) => {
    setEditData(null);
    setAnchorEl(event.currentTarget);
  };

  const handleOpenEdit = (
    event: React.MouseEvent<HTMLElement>,
    doc: DocumentData,
  ) => {
    setEditData(doc);
    setAnchorEl(event.currentTarget);
  };

  const handleCloseModal = () => {
    setAnchorEl(null);
    setIsModalOpen(false);
  };

  const handleDownload = async (doc: DocumentData) => {
    try {
      // 1. Робимо запит через наш налаштований axios instance
      const response = await api.get(API_ENDPOINTS.DOCUMENTS.Download(doc.id), {
        responseType: "blob", // КРИТИЧНО: кажемо axios не намагатися парсити JSON
      });

      // 2. Створюємо тимчасове посилання в пам'яті браузера
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;

      // 3. Вказуємо ім'я файлу (можна взяти з даних документа)
      link.setAttribute("download", doc.fileName || `${doc.title}.docx`);

      // 4. Додаємо в DOM, клікаємо і видаляємо
      document.body.appendChild(link);
      link.click();

      // Чистимо за собою пам'ять
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);

      snack.success("Завантаження розпочато");
    } catch (error) {
      console.error("Download error:", error);
      snack.error("Не вдалося завантажити файл");
    }
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("title", {
        header: "Назва документа",
        cell: ({ row }) => {
          const { icon } = getFileTypeConfig(row.original.fileName, theme);
          return (
            <Stack direction="row" alignItems="center" spacing={2}>
              {icon}
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {row.original.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {row.original.fileName}
                </Typography>
              </Box>
            </Stack>
          );
        },
      }),
      columnHelper.accessor("counterparty", {
        header: "Контрагент",
        cell: (info) => (
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {info.getValue()}
          </Typography>
        ),
      }),
      columnHelper.accessor("amount", {
        header: "Сума",
        cell: (info) => (
          <Typography
            variant="body2"
            sx={{ fontWeight: 800, color: "primary.main" }}
          >
            {new Intl.NumberFormat("uk-UA", {
              style: "currency",
              currency: "UAH",
            }).format(info.getValue())}
          </Typography>
        ),
      }),
      columnHelper.accessor("status", {
        header: "Статус",
        cell: (info) => {
          const val = info.getValue();
          const colors = STATUS_COLORS[val] || {
            bg: "#F3F4F6",
            text: "#374151",
          };
          return (
            <Chip
              label={val}
              size="small"
              sx={{
                bgcolor: colors.bg,
                color: colors.text,
                fontWeight: 700,
                borderRadius: 1.5,
                fontSize: "0.7rem",
              }}
            />
          );
        },
      }),
      columnHelper.display({
        id: "actions",
        header: () => <Box sx={{ textAlign: "right" }}>Дії</Box>,
        cell: ({ row }) => (
          <Stack direction="row" justifyContent="flex-end" spacing={0.5}>
            {(row.original.fileName && readPermission) && (
              <Tooltip title="Завантажити оригінал">
                <IconButton
                  size="small"
                  onClick={() => handleDownload(row.original)}
                  color="inherit"
                >
                  <FileDownloadIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            <Tooltip title="Редагувати">
              <IconButton
                size="small"
                onClick={(e) => handleOpenEdit(e, row.original)}
                color="primary"
              >
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            {deletePermission && (
              <Tooltip title="Видалити">
                <IconButton
                  size="small"
                  onClick={() => setDocToDelete(row.original)}
                  color="error"
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        ),
      }),
    ],
    [],
  );

  const table = useReactTable({
    data: documents,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 4 }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{ fontWeight: 800, letterSpacing: "-0.02em" }}
          >
            Документи
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Смарт-керування документообігом Phi-3.5
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenAdd}
          sx={{
            borderRadius: 3,
            py: 1.2,
            px: 3,
            boxShadow: "0 10px 15px -3px rgba(37, 99, 235, 0.2)",
          }}
        >
          Додати документ
        </Button>
      </Stack>

      <TableContainer
        component={Paper}
        sx={{
          borderRadius: 4,
          boxShadow: "0 4px 20px -5px rgb(0 0 0 / 0.1)",
          border: "1px solid",
          borderColor: "divider",
        }}
      >
        <Table>
          <TableHead sx={{ bgcolor: "action.hover" }}>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableCell
                    key={header.id}
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.7rem",
                      textTransform: "uppercase",
                      py: 2,
                    }}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableHead>
          <TableBody>
            {isLoading
              ? [...Array(3)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={5}>
                      <Skeleton height={50} />
                    </TableCell>
                  </TableRow>
                ))
              : table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    sx={{
                      "&:hover": { bgcolor: "action.hover" },
                      transition: "0.2s",
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} sx={{ py: 1.5 }}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </TableContainer>

      <DocumentFormModal
        open={isModalOpen || anchorEl !== null}
        onClose={handleCloseModal}
        anchorEl={anchorEl}
        initialData={editData}
        title={editData ? "Редагування документа" : "Новий документ"}
        onSubmit={upsertDoc}
        isPending={isSaving}
        setEditData={setEditData}
      />

      <DeleteConfirmDialog
        open={Boolean(docToDelete)}
        onClose={() => setDocToDelete(null)}
        onConfirm={() => docToDelete && deleteDoc(docToDelete.id)}
        isPending={isDeleting}
        title="Видалити документ?"
        description={`Ви впевнені, що хочете видалити "${docToDelete?.title}"? Файл також буде видалено з сервера.`}
      />
    </Box>
  );
};
