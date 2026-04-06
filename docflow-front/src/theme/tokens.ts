export const TOKENS = {
  COLORS: {
    PRIMARY: {
      LIGHT: '#60a5fa',
      DEFAULT: '#2563eb',
      DARK: '#1e3a8a',
      SOFT: '#dbeafe',
    },
    SECONDARY: {
      DEFAULT: '#6b7280',
    },
    BG: {
      LIGHT: { DEFAULT: '#f8fafc', PAPER: '#ffffff' },
      DARK: { DEFAULT: '#0f172a', PAPER: '#1e293b' },
    },
    SEMANTIC: {
      SUCCESS: '#10b981',
      WARNING: '#f59e0b',
      ERROR: '#ef4444',
      INFO: '#3b82f6',
    },
    DIVIDER: {
      LIGHT: '#e2e8f0',
      DARK: '#334155',
    }
  },
  SPACING: {
    BASE: 8, // 8pt сетка для визуального ритма
  },
  SHADOWS: {
    LIGHT: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
    DARK: '0 4px 6px -1px rgb(0 0 0 / 0.2)',
  }
} as const; // as const гарантирует неизменяемость значений