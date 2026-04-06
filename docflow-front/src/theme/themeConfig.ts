// src/theme/themeConfig.ts
import { type PaletteMode, type ThemeOptions } from '@mui/material';
import { TOKENS } from './tokens';

export const getDesignTokens = (mode: PaletteMode): ThemeOptions => {
  const isLight = mode === 'light';
  const colors = TOKENS.COLORS;

  return {
    palette: {
      mode,
      primary: {
        main: isLight ? colors.PRIMARY.DEFAULT : colors.PRIMARY.LIGHT,
        dark: colors.PRIMARY.DARK,
        light: colors.PRIMARY.SOFT,
      },
      secondary: {
        main: colors.SECONDARY.DEFAULT,
      },
      background: {
        default: isLight ? colors.BG.LIGHT.DEFAULT : colors.BG.DARK.DEFAULT,
        paper: isLight ? colors.BG.LIGHT.PAPER : colors.BG.DARK.PAPER,
      },
      success: { main: colors.SEMANTIC.SUCCESS },
      warning: { main: colors.SEMANTIC.WARNING },
      error: { main: colors.SEMANTIC.ERROR },
      divider: isLight ? colors.DIVIDER.LIGHT : colors.DIVIDER.DARK,
    },
    typography: {
      fontFamily: "'Inter', system-ui, sans-serif",
      h1: { fontSize: '2.25rem', fontWeight: 700 },
      h2: { fontSize: '1.875rem', fontWeight: 600 },
      button: { 
        textTransform: 'none', 
        fontWeight: 500 
      },
    },
    shape: {
      borderRadius: TOKENS.SPACING.BASE, // Использование токена для скруглений
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            padding: `${TOKENS.SPACING.BASE}px ${TOKENS.SPACING.BASE * 2}px`, // 8px и 16px
            transition: 'all 150ms ease',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            boxShadow: isLight ? TOKENS.SHADOWS.LIGHT : TOKENS.SHADOWS.DARK,
          },
        },
      },
    },
  };
};