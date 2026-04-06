import React from "react";
import { type Theme } from "@mui/material";
import DescriptionIcon from "@mui/icons-material/Description";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";

/** * Конфігурація для відображення типу файлу */
export type FileConfig = {
  icon: React.ReactNode;
  label: string;
  color: string;
};

/** * Хелпер для отримання іконки та назви типу за ім'ям файлу */
export const getFileTypeConfig = (
  fileName: string,
  theme: Theme,
): FileConfig => {
  const extension = fileName.split(".").pop()?.toLowerCase();

  switch (extension) {
    case "pdf":
      return {
        icon: <PictureAsPdfIcon sx={{ fontSize: 32, color: "#f44336" }} />,
        label: "PDF Документ",
        color: "#f44336", // Червоний PDF
      };
    case "doc":
    case "docx":
      return {
        icon: <DescriptionIcon sx={{ fontSize: 32, color: "#2196f3" }} />,
        label: "Word Документ",
        color: "#2196f3", // Синій Word
      };
    default:
      return {
        icon: <InsertDriveFileIcon sx={{ fontSize: 32 }} />,
        label: "Файл",
        color: theme.palette.text.secondary,
      };
  }
};
