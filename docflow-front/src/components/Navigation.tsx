import React, { useState } from "react";
import {
  Box,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Tooltip,
  Typography,
  Stack,
  Menu,
  MenuItem,
  Switch,
} from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../store/AuthContext";
import { useThemeContext } from "../store/ThemeContext";
import { MENU_ITEMS } from "./SidebarConfig";

// Іконки
import MenuIcon from "@mui/icons-material/Menu";
import MenuOpenIcon from "@mui/icons-material/MenuOpen";
import ViewSidebarIcon from "@mui/icons-material/ViewSidebar";
import ViewStreamIcon from "@mui/icons-material/ViewStream";
import SettingsIcon from "@mui/icons-material/Settings";
import DarkModeIcon from "@mui/icons-material/Brightness4";
import LightModeIcon from "@mui/icons-material/Brightness7";
import LogoutIcon from "@mui/icons-material/Logout"; // Нова іконка для виходу

type NavigationProps = {
  position: "side" | "bottom";
  collapsed: boolean;
  onToggleCollapse: () => void;
  onTogglePosition: () => void;
};

export const Navigation = ({
  position,
  collapsed,
  onToggleCollapse,
  onTogglePosition,
}: NavigationProps) => {
  const { hasPermission, logout } = useAuth(); // Отримуємо метод logout
  const { mode, toggleTheme } = useThemeContext();
  const navigate = useNavigate();
  const location = useLocation();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const openSettings = Boolean(anchorEl);

  const isSide = position === "side";

  const handleOpenSettings = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseSettings = () => {
    setAnchorEl(null);
  };

  // Обробник виходу з плавним переходом
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <Paper
      elevation={isSide ? 4 : 12}
      sx={{
        position: "fixed",
        ...(isSide
          ? {
              top: 16,
              left: 16,
              bottom: 16,
              height: "calc(100vh - 32px)",
              width: collapsed ? 76 : 260,
            }
          : {
              bottom: 24,
              left: "50%",
              transform: "translateX(-50%)",
              width: "auto",
              height: "auto",
            }),
        display: "flex",
        flexDirection: isSide ? "column" : "row",
        bgcolor: "background.paper",
        backgroundImage: "none",
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 4,
        transition: "all 400ms cubic-bezier(0.4, 0, 0.2, 1)",
        zIndex: 1200,
        overflow: "visible",
      }}
    >
      {/* Шапка (Docflow Logo & Toggle) */}
      {isSide && (
        <Box
          sx={{
            p: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "space-between",
          }}
        >
          {!collapsed && (
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 700, color: "primary.main", ml: 1 }}
            >
              DOCFLOW
            </Typography>
          )}
          <IconButton onClick={onToggleCollapse} size="small">
            {collapsed ? <MenuIcon /> : <MenuOpenIcon />}
          </IconButton>
        </Box>
      )}

      {/* Список навигації */}
      <List
        sx={{
          display: "flex",
          flexDirection: isSide ? "column" : "row",
          p: 1.5,
          gap: 1,
          flexGrow: 1,
        }}
      >
        {MENU_ITEMS.map(
          (item) =>
            (!item.permission || hasPermission(item.permission)) && (
              <ListItem key={item.path} disablePadding sx={{ width: "auto" }}>
                <Tooltip
                  title={collapsed || !isSide ? item.title : ""}
                  placement="right"
                  arrow
                >
                  <ListItemButton
                    onClick={() => navigate(item.path)}
                    selected={location.pathname === item.path}
                    sx={{
                      borderRadius: 3,
                      justifyContent:
                        collapsed && isSide ? "center" : "flex-start",
                      minHeight: 48,
                      px: collapsed && isSide ? 1.5 : 2,
                      "&.Mui-selected": {
                        bgcolor: "primary.light",
                        color: "primary.main",
                        "& .MuiListItemIcon-root": { color: "primary.main" },
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{ minWidth: collapsed && isSide ? 0 : 36 }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    {(!collapsed || !isSide) && (
                      <ListItemText
                        primary={item.title}
                        primaryTypographyProps={{
                          fontSize: "0.875rem",
                          fontWeight: 500,
                        }}
                      />
                    )}
                  </ListItemButton>
                </Tooltip>
              </ListItem>
            ),
        )}
      </List>

      {/* Секція управління */}
      <Box
        sx={{
          p: 1.5,
          display: "flex",
          flexDirection: isSide ? "column" : "row",
          alignItems: "center",
          gap: 1,
          bgcolor: isSide ? "action.hover" : "transparent",
          borderTop: isSide ? "1px solid" : "none",
          borderLeft: !isSide ? "1px solid" : "none",
          borderColor: "divider",
          borderBottomLeftRadius: isSide ? 26 : 0,
          borderBottomRightRadius: isSide ? 26 : 0,
        }}
      >
        <Stack direction={isSide ? "column" : "row"} spacing={1}>
          <Tooltip title="Налаштування інтерфейсу">
            <IconButton
              size="small"
              sx={{ borderRadius: 2 }}
              onClick={handleOpenSettings}
            >
              <SettingsIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          {/* Кнопка виходу з акцентним семантичним кольором */}
          <Tooltip title="Вийти з системи">
            <IconButton
              onClick={handleLogout}
              sx={{
                borderRadius: 2,
                color: "error.main", // Використання семантичного червоного
                "&:hover": {
                  bgcolor: "error.light",
                  color: "white",
                  boxShadow: "0 4px 6px -1px rgba(239, 68, 68, 0.2)",
                },
              }}
            >
              <LogoutIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title={isSide ? "Режим дока" : "Боковий режим"}>
            <IconButton
              onClick={onTogglePosition}
              color="primary"
              sx={{
                borderRadius: 2,
                bgcolor: "background.paper",
                boxShadow: 1,
              }}
            >
              {isSide ? (
                <ViewStreamIcon fontSize="small" />
              ) : (
                <ViewSidebarIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>

      {/* Системне меню настроек */}
      <Menu
        id="settings-menu"
        anchorEl={anchorEl}
        open={openSettings}
        onClose={handleCloseSettings}
        transformOrigin={{
          horizontal: "left",
          vertical: isSide ? "bottom" : "top",
        }}
        anchorOrigin={{
          horizontal: isSide ? "right" : "center",
          vertical: isSide ? "bottom" : "top",
        }}
        PaperProps={{
          sx: {
            ml: isSide ? 2 : 0,
            mb: !isSide ? 2 : 0,
            borderRadius: 3,
            minWidth: 200,
            boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
            border: "1px solid",
            borderColor: "divider",
          },
        }}
      >
        <MenuItem
          onClick={toggleTheme}
          sx={{ py: 1.5, borderRadius: 2, mx: 1 }}
        >
          <ListItemIcon>
            {mode === "dark" ? (
              <DarkModeIcon fontSize="small" />
            ) : (
              <LightModeIcon fontSize="small" />
            )}
          </ListItemIcon>
          <ListItemText
            primary="Темна тема"
            primaryTypographyProps={{ fontSize: "0.875rem" }}
          />
          <Switch
            edge="end"
            checked={mode === "dark"}
            size="small"
            disableRipple
          />
        </MenuItem>
      </Menu>
    </Paper>
  );
};
