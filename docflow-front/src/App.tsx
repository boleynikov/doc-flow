// src/App.tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./store/AuthContext";
import { ThemeContextProvider } from "./store/ThemeContext"; // Наш новый провайдер
import { AppRouter } from "./AppRouter";
import { CssBaseline } from "@mui/material";
import { SnackbarProvider } from "./store/SnackbarProvider";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeContextProvider>
        <CssBaseline /> {/* Применяет фоновые цвета и сбрасывает стили */}
        <AuthProvider>
          <SnackbarProvider>
            <AppRouter />
          </SnackbarProvider>
        </AuthProvider>
      </ThemeContextProvider>
    </QueryClientProvider>
  );
}

export default App;
