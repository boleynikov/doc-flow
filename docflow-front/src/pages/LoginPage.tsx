import React, { useState } from 'react';
import { 
  Container, 
  Box, 
  Paper, 
  Typography, 
  TextField, 
  Button, 
  Alert, 
  CircularProgress,
  InputAdornment,
  IconButton,
  Stack,
  Fade
} from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../store/AuthContext';
import { API_ENDPOINTS } from '../api/endpoints';

// Іконки для покращення UX
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

export const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      const { data } = await api.post(API_ENDPOINTS.AUTH.LOGIN, { username, password });
      return data;
    },
    onSuccess: (data) => {
      login(data.token);
      navigate('/documents');
    },
    onError: (err: any) => {
      const message = err.response?.data || 'Помилка авторизації. Перевірте дані.';
      setError(typeof message === 'string' ? message : 'Невірний логін або пароль');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username || !password) {
      setError('Будь ласка, заповніть усі поля');
      return;
    }
    mutate();
  };

  return (
    <Box 
      sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        // Градієнт для створення глибини та відображення бренду
        background: (theme) => theme.palette.mode === 'light' 
          ? 'radial-gradient(circle at 2% 10%, rgba(37, 99, 235, 0.05) 0%, rgba(255, 255, 255, 1) 100%)'
          : 'radial-gradient(circle at 2% 10%, rgba(30, 58, 138, 0.2) 0%, rgba(15, 23, 42, 1) 100%)',
      }}
    >
      <Container maxWidth="xs">
        <Fade in timeout={800}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: { xs: 3, sm: 5 }, 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              width: '100%',
              borderRadius: 4, // Системне заокруглення
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
            }}
          >
            {/* Брендинг */}
            <Box sx={{ mb: 4, textAlign: 'center' }}>
              <Box 
                sx={{ 
                  width: 48, 
                  height: 48, 
                  bgcolor: 'primary.main', 
                  borderRadius: 2, 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  mb: 2,
                  boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.4)'
                }}
              >
                <LockOutlinedIcon sx={{ color: 'white' }} />
              </Box>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 800, letterSpacing: '-0.025em' }}>
                Вітаємо
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Увійдіть у свій аккаунт DocFlow
              </Typography>
            </Box>

            {error && (
              <Alert 
                severity="error" 
                variant="outlined"
                sx={{ width: '100%', mb: 3, borderRadius: 2, borderWidth: '1px' }}
              >
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
              <Stack spacing={2.5}>
                <TextField
                  fullWidth
                  label="Логін"
                  variant="outlined"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isPending}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutlineIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />

                <TextField
                  fullWidth
                  label="Пароль"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isPending}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon fontSize="small" color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={isPending}
                  sx={{ 
                    mt: 1, 
                    py: 1.8, 
                    borderRadius: 3, 
                    fontWeight: 600,
                    boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)',
                    '&:hover': {
                      boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.3)',
                    }
                  }}
                >
                  {isPending ? <CircularProgress size={24} color="inherit" /> : 'Увійти до системи'}
                </Button>
              </Stack>
            </Box>
            
            <Typography variant="caption" color="text.disabled" sx={{ mt: 4 }}>
              © 2026 DocFlow Design System
            </Typography>
          </Paper>
        </Fade>
      </Container>
    </Box>
  );
};