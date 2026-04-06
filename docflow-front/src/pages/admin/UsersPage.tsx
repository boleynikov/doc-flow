import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline"; // Нова іконка
import {
  Box,
  Button,
  Chip,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  IconButton,
  Tooltip,
} from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";

import api from "../../api/api";
import { API_ENDPOINTS } from "../../api/endpoints";
import { UserFormModal } from "./UserFormModal";
import type { AddUserFormData } from "../../schema/users/addUserSchema";
import { DeleteConfirmDialog } from "../../components/common/DeleteConfirmDialog";
import { useSnack } from "../../store/SnackbarProvider";

interface UserData {
  username: string;
  roles: string[];
}

const columnHelper = createColumnHelper<UserData>();

export const UsersPage = () => {
  const queryClient = useQueryClient();
  const snack = useSnack();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const [editData, setEditData] = useState<AddUserFormData | null>(null);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const handleOpenAdd = (event: React.MouseEvent<HTMLElement>) => {
    setEditData(null);
    setAnchorEl(event.currentTarget);
  };

  const handleOpenEdit = (
    event: React.MouseEvent<HTMLElement>,
    user: UserData,
  ) => {
    setEditData({ username: user.username, password: "", roles: user.roles });
    setAnchorEl(event.currentTarget);
  };

  const handleCloseModal = () => {
    setAnchorEl(null);
  };

  // Мутація для створення
  const { mutate: createUser, isPending: isCreating } = useMutation({
    mutationFn: (data: AddUserFormData) =>
      api.post(API_ENDPOINTS.ADMIN.CREATE_USER, {
        ...data,
        roleNames: data.roles,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.ADMIN.USERS] });
      handleCloseModal();
    },
  });

  // Мутація для оновлення
  const { mutate: updateUser, isPending: isUpdating } = useMutation({
    mutationFn: (data: AddUserFormData) =>
      api.put(API_ENDPOINTS.ADMIN.UPDATE_ROLES, {
        ...data,
        newRoleNames: data.roles,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.ADMIN.USERS] });
      handleCloseModal();
    },
  });

  const { mutate: deleteUser, isPending: isDeleting } = useMutation({
    mutationFn: (username: string) =>
      api.delete(API_ENDPOINTS.ADMIN.DELETE_USER(username)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_ENDPOINTS.ADMIN.USERS] });
      setUserToDelete(null); // Закриваємо діалог після успіху
    },
    onError: (err: any) => {
      const message = err.response?.data || "Не вдалося видалити користувача";
      snack.error(message); // Виклик помилки
    },
  });

  const { data: users = [], isLoading } = useQuery({
    queryKey: [API_ENDPOINTS.ADMIN.USERS],
    queryFn: async () => {
      const { data } = await api.get(API_ENDPOINTS.ADMIN.USERS);
      return data as UserData[];
    },
  });

  const columns = useMemo(
    () => [
      columnHelper.accessor("username", {
        header: "Користувач",
        cell: (info) => (
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {info.getValue()}
          </Typography>
        ),
      }),
      columnHelper.accessor("roles", {
        header: "Ролі",
        cell: (info) => (
          <Stack direction="row" spacing={1}>
            {info.getValue().map((role) => (
              <Chip
                key={role}
                label={role}
                size="small"
                variant="outlined"
                sx={{
                  borderRadius: 1.5,
                  fontWeight: 500,
                  bgcolor: "action.hover",
                  border: "none",
                }}
              />
            ))}
          </Stack>
        ),
      }),
      columnHelper.display({
        id: "actions",
        header: () => <Box sx={{ textAlign: "right" }}>Дії</Box>,
        cell: ({ row }) => (
          <Stack direction="row" justifyContent="flex-end" spacing={0.5}>
            {/* Кнопка редагування */}
            <Tooltip title="Редагувати">
              <IconButton
                size="small"
                onClick={(e) => handleOpenEdit(e, row.original)}
                sx={{ borderRadius: 2, color: "primary.main" }}
              >
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            {/* Кнопка видалення з червоним акцентом */}
            <Tooltip title="Видалити">
              <IconButton
                size="small"
                onClick={() => setUserToDelete(row.original.username)}
                sx={{
                  borderRadius: 2,
                  color: "error.main",
                  "&:hover": { bgcolor: "error.light", color: "white" },
                }}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        ),
      }),
    ],
    [],
  );

  const table = useReactTable({
    data: users,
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
            Користувачі
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Керування доступами системи
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={(e) => handleOpenAdd(e)}
          sx={{
            borderRadius: 3,
            py: 1.2,
            px: 3,
            boxShadow: "0 10px 15px -3px rgba(37, 99, 235, 0.2)",
          }}
        >
          Додати користувача
        </Button>
      </Stack>

      <TableContainer
        component={Paper}
        sx={{
          borderRadius: 4,
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
        }}
      >
        <Table>
          <TableHead
            sx={{
              bgcolor: "background.paper",
              borderBottom: "2px solid",
              borderColor: "divider",
            }}
          >
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableCell
                    key={header.id}
                    sx={{
                      fontWeight: 700,
                      color: "text.secondary",
                      fontSize: "0.75rem",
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
              ? [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={3}>
                      <Skeleton height={45} />
                    </TableCell>
                  </TableRow>
                ))
              : table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    sx={{
                      "&:hover": { bgcolor: "action.hover" },
                      transition: "all 0.2s",
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} sx={{ py: 2 }}>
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

      <UserFormModal
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorEl={anchorEl}
        initialData={editData}
        title={editData ? "Редагувати профіль" : "Новий користувач"}
        onSubmit={editData ? updateUser : createUser}
        isPending={isCreating || isUpdating}
      />

      <DeleteConfirmDialog
        open={Boolean(userToDelete)}
        onClose={() => setUserToDelete(null)}
        onConfirm={() => userToDelete && deleteUser(userToDelete)}
        isPending={isDeleting}
        title="Видалити користувача?"
        description={`Ви впевнені, що хочете видалити користувача ${userToDelete}? Цю дію неможливо буде скасувати.`}
      />
    </Box>
  );
};
