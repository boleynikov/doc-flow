// src/store/ThemeContext.tsx
import React, { createContext, useContext, useMemo, useState } from 'react';
import { createTheme, ThemeProvider, type PaletteMode } from '@mui/material';
import { getDesignTokens } from '../theme/themeConfig';

type ThemeContextType = {
  mode: PaletteMode;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>(null!);

export const ThemeContextProvider = ({ children }: { children: React.ReactNode }) => {
  // Инициализация из localStorage для сохранения выбора пользователя
  const [mode, setMode] = useState<PaletteMode>(
    (localStorage.getItem('themeMode') as PaletteMode) || 'light'
  );

  const toggleTheme = () => {
    setMode((prev) => {
      const newMode = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('themeMode', newMode); // Сохраняем состояние
      return newMode;
    });
  };

  // Мемоизация темы для предотвращения лишних рендеров
  const theme = useMemo(() => createTheme(getDesignTokens(mode)), [mode]);

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <ThemeProvider theme={theme}>
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};

export const useThemeContext = () => useContext(ThemeContext);