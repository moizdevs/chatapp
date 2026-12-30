import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, tokenStore } from '../../lib/api';
import type { User } from '../../types';

interface Auth {
  user: User | null;
  isRestoring: boolean;
  error: Error | null;
  retry: () => void;
  signIn: (token: string, user: User) => void;
  signOut: () => void;
  setUser: (user: User) => void;
}

const AuthContext = createContext<Auth | null>(null);
const ME = ['me'];

// Login and signup responses include the password hash. Never keep it.
export const sanitize = ({ password: _, ...user }: User & { password?: string }): User => user;

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(tokenStore.get);
  const me = useQuery({
    queryKey: ME,
    queryFn: async () => sanitize((await api.get('/users/check-auth')).data.user),
    enabled: !!token,
    staleTime: Infinity,
  });

  const signOut = useCallback(() => {
    tokenStore.clear();
    setToken(null);
    queryClient.clear();
  }, [queryClient]);

  const signIn = useCallback((next: string, user: User) => {
    queryClient.clear();
    tokenStore.set(next);
    queryClient.setQueryData(ME, sanitize(user));
    setToken(next);
  }, [queryClient]);

  // Keep other tabs in step with login and logout.
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === tokenStore.key || e.key === null) window.location.reload();
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  useEffect(() => {
    if (me.error?.message === 'User not found') signOut();
  }, [me.error, signOut]);

  const value = useMemo<Auth>(() => ({
    user: token ? (me.data ?? null) : null,
    isRestoring: !!token && me.isPending,
    error: token && !me.data ? me.error : null,
    retry: () => void me.refetch(),
    signIn,
    signOut,
    setUser: (user) => queryClient.setQueryData(ME, sanitize(user)),
  }), [token, me, signIn, signOut, queryClient]);

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
