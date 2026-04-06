import { Box, Button, Stack, Typography, useTheme } from "@mui/material";
import React from "react";
// Іконки для різних типів файлів
import FileDownloadIcon from "@mui/icons-material/FileDownload";

import api from "../api/api";
import { API_ENDPOINTS } from "../api/endpoints";
import { useSnack } from "../store/SnackbarProvider";
import { getFileTypeConfig } from "../utils/fileUtils";

interface AttachedFileCardProps {
  id: string;
  fileName: string;
}

export const AttachedFileCard = ({ id, fileName }: AttachedFileCardProps) => {
  const snack = useSnack();
  const theme = useTheme();

  const { icon, label } = getFileTypeConfig(fileName, theme);

  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const response = await api.get(API_ENDPOINTS.DOCUMENTS.Download(id), {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      snack.error("Не вдалося завантажити файл");
    }
  };

  return (
    <Box
      sx={{
        mt: 1,
        p: 1.5,
        borderRadius: 3,
        border: "1px solid",
        borderColor: "divider",
        bgcolor:
          theme.palette.mode === "dark"
            ? "rgba(255, 255, 255, 0.05)"
            : "action.hover",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        transition: "all 0.2s ease",
        "&:hover": {
          borderColor: "primary.main",
          bgcolor:
            theme.palette.mode === "dark"
              ? "rgba(255, 255, 255, 0.08)"
              : "rgba(0, 0, 0, 0.04)",
        },
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={2}
        sx={{ minWidth: 0 }}
      >
        {/* Динамічна іконка */}
        <Box sx={{ display: 'flex', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }}>
          {icon}
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="caption"
            sx={{
              display: "block",
              color: "text.secondary",
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: "0.6rem",
              letterSpacing: "0.08em",
            }}
          >
            {label}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 700,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              pr: 1
            }}
          >
            {fileName}
          </Typography>
        </Box>
      </Stack>

      <Button
        size="small"
        variant="text"
        startIcon={<FileDownloadIcon />}
        onClick={handleDownload}
        sx={{
          borderRadius: 2,
          textTransform: "none",
          fontWeight: 700,
          ml: 2,
          flexShrink: 0,
          whiteSpace: 'nowrap'
        }}
      >
        Скачати
      </Button>
    </Box>
  );
};