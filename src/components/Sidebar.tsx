import { User } from '@/types';
import { LayoutDashboard, FileText, Upload, Settings, LogOut } from 'lucide-react';

interface Props { page: string; onPage: (p: string) => void; user: User; onLogout: () => void; }

export function Sidebar({ page, onPage, user, onLogout }: Props) {
  const isAdmin = user.role === 'admin';
  const items = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Главная' },
    { id: 'forecast', icon: FileText, label: 'Прогноз' },
    ...(isAdmin ? [{ id: 'import', icon: Upload, label: 'Импорт' }] : []),
    ...(isAdmin ? [{ id: 'admin', icon: Settings, label: 'Админ' }] : []),
  ];

  return (
    <aside className="w-64 bg-white border-r flex flex-col h-screen">
      <div className="p-4 border-b font-bold text-blue-700">SalesForecast</div>
      <nav className="flex-1 p-2 space-y-1">
        {items.map(i => (
          <button key={i.id} onClick={() => onPage(i.id)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded text-sm ${page === i.id ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
            <i.icon size={18} /> {i.label}
          </button>
        ))}
      </nav>
      <div className="p-3 border-t">
        <div className="text-xs text-gray-500 mb-1 truncate">{user.email}</div>
        <button onClick={onLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded text-sm text-red-600 hover:bg-red-50">
          <LogOut size={18} /> Выйти
        </button>
      </div>
    </aside>
  );
}