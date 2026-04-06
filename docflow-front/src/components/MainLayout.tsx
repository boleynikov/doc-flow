import { Box } from '@mui/material';
import { Navigation } from './Navigation';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
  const [position, setPosition] = useLocalStorage<'side' | 'bottom'>('ui-nav-position', 'side');
  const [collapsed, setCollapsed] = useLocalStorage<boolean>('ui-nav-collapsed', false);

  const isSide = position === 'side';

  // Обработчик смены позиции
  const handleTogglePosition = () => {
    setPosition(prev => prev === 'side' ? 'bottom' : 'side');
  };

  /**
   * Расчет динамических отступов
   * Side: Смещение контента вправо (отступ 16px + ширина меню + зазор 16px)
   * Bottom: Контент по центру с нижним отступом под док
   */
  const getMainStyles = () => {
    const sidebarOffset = 16; // Отступ сайдбара от края
    const sidebarWidth = collapsed ? 76 : 260;
    const contentGap = 16; // Зазор между меню и контентом

    return {
      flexGrow: 1,
      minHeight: '100vh',
      transition: 'all 400ms cubic-bezier(0.4, 0, 0.2, 1)', // Синхронизация с навигацией
      
      // Горизонтальные отступы
      pl: isSide ? `${sidebarOffset + sidebarWidth + contentGap}px` : 4,
      pr: 4,
      pt: 4,
      
      // Нижний отступ для режима дока
      pb: isSide ? 4 : 16, 
      
      // Эргономика: ограничиваем ширину в режиме дока для читаемости
      maxWidth: isSide ? 'none' : '1400px',
      mx: 'auto',
      width: '100%',
    };
  };

  return (
    <Box sx={{ display: 'flex', bgcolor: 'background.default', minHeight: '100vh' }}>
      {/* Навигация теперь всегда fixed внутри компонента */}
      <Navigation 
        position={position} 
        collapsed={collapsed} 
        onToggleCollapse={() => setCollapsed(!collapsed)}
        onTogglePosition={handleTogglePosition}
      />
      
      <Box component="main" sx={getMainStyles()}>
        {/* Контейнер для плавного появления контента */}
        <Box sx={{ 
          opacity: 1,
          animation: 'fadeIn 0.5s ease-in-out',
          '@keyframes fadeIn': {
            from: { opacity: 0, transform: 'translateY(10px)' },
            to: { opacity: 1, transform: 'translateY(0)' }
          }
        }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};