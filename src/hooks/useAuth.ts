import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { User } from '@/types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email || '', name: 'Менеджер', role: 'manager', createdAt: new Date() });
      }
      setLoading(false);
    });
  }, []);

  const signIn = async (email: string, pass: string) => {
    await supabase.auth.signInWithPassword({ email, password: pass });
    setUser({ id: '1', email, name: email.split('@')[0], role: 'manager', createdAt: new Date() });
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return { user, loading, signIn, signOut };
}