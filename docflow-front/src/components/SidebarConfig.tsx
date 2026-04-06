// src/components/SidebarConfig.tsx
import DescriptionIcon from '@mui/icons-material/Description';
import PeopleIcon from '@mui/icons-material/People';
import ChatIcon from '@mui/icons-material/Chat';

export const MENU_ITEMS = [
  { title: 'Документи', path: '/documents', icon: <DescriptionIcon />, permission: 'docs.read' },
  { title: 'Користувачі', path: '/admin/users', icon: <PeopleIcon />, permission: 'admin.all' },
  { title: 'Чат', path: '/chat', icon: <ChatIcon /> },
];