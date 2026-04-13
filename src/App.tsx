import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';
import { ForecastPage } from './pages/ForecastPage';
import { ImportPage } from './pages/ImportPage';
import { AdminPage } from './pages/AdminPage';
import { Sidebar } from './components/Sidebar';

export default function App() {
  const { user, loading, signOut } = useAuth();
  const [page, setPage] = useState('dashboard');

  if (loading) return <div className="p-10 text-center">Загрузка...</div>;
  if (!user) return <LoginPage />;

  const isAdmin = user.role === 'admin';

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar page={page} onPage={setPage} user={user} onLogout={signOut} />
      <main className="flex-1 overflow-auto p-6">
        {page === 'dashboard' && <Dashboard />}
        {page === 'forecast' && <ForecastPage />}
        {isAdmin && page === 'import' && <ImportPage />}
        {isAdmin && page === 'admin' && <AdminPage />}
      </main>
    </div>
  );
}