import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"; // "Магічна" іконка для AI
import { Box, CircularProgress, Typography } from "@mui/material";
import { useDropzone } from "react-dropzone";

type Props = {
  onUpload: (file: File) => void;
  isAnalyzing: boolean;
};

export const FileDropZone = ({ onUpload, isAnalyzing }: Props) => {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (files) => onUpload(files[0]),
    multiple: false,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
    },
  });

  return (
    <Box
      {...getRootProps()}
      sx={{
        border: "2px dashed",
        borderColor: isDragActive ? "primary.main" : "divider",
        borderRadius: 3,
        p: 2,
        textAlign: "center",
        cursor: "pointer",
        transition: "all 0.2s ease",
        bgcolor: isDragActive ? "action.hover" : "background.paper",
        "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" },
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 1,
        minWidth: 140,
      }}
    >
      <input {...getInputProps()} />
      {isAnalyzing ? (
        <>
          <CircularProgress size={24} />
          <Typography variant="caption" sx={{ fontWeight: 600 }}>
            AI думає...
          </Typography>
        </>
      ) : (
        <>
          <AutoAwesomeIcon color="primary" fontSize="small" />
          <Typography
            variant="caption"
            sx={{ color: "text.secondary", fontWeight: 700 }}
          >
            Smart Import
          </Typography>
        </>
      )}
    </Box>
  );
};
