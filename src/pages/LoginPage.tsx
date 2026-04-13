import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';

export function LoginPage() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signIn(email, pass);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow w-80 space-y-4">
        <h2 className="text-xl font-bold text-center">Вход</h2>
        <input className="w-full p-2 border rounded" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input className="w-full p-2 border rounded" type="password" placeholder="Пароль" value={pass} onChange={e => setPass(e.target.value)} />
        <button className="w-full bg-blue-600 text-white p-2 rounded">Войти</button>
        <button type="button" onClick={() => signIn('demo@demo.ru', 'demo')} className="w-full bg-gray-200 p-2 rounded text-sm">Демо-вход</button>
      </form>
    </div>
  );
}