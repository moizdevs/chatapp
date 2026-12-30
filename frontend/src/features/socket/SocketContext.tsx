import { useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { io, type Socket } from 'socket.io-client';
import { API_URL, tokenStore } from '../../lib/api';
import { useAuth } from '../auth/AuthContext';

interface Live {
  socket: Socket | null;
  online: Set<string>;
  connected: boolean;
}

const SocketContext = createContext<Live>({ socket: null, online: new Set(), connected: false });
export const useSocket = () => useContext(SocketContext);

export function SocketProvider({ children }: { children: ReactNode }) {
  const userId = useAuth().user?._id;
  const queryClient = useQueryClient();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [online, setOnline] = useState<Set<string>>(new Set());
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!userId) return;
    const s = io(API_URL || '/', {
      query: { userId }, // read by the current backend
      auth: { token: tokenStore.get() }, // verified by the patched backend
      transports: ['websocket'], // the server has no Socket.io CORS config
    });
    s.on('connect', () => {
      setConnected(true);
      void queryClient.invalidateQueries(); // recover anything missed while offline
    });
    s.on('disconnect', () => setConnected(false));
    s.on('getOnlineUsers', (ids: string[]) => setOnline(new Set(ids)));
    s.on('newMessage', () => void queryClient.invalidateQueries({ queryKey: ['users'] }));
    setSocket(s);
    return () => {
      s.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [userId, queryClient]);

  const value = useMemo(() => ({ socket, online, connected }), [socket, online, connected]);
  return <SocketContext value={value}>{children}</SocketContext>;
}
