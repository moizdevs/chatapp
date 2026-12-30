import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import type { Message, UsersResponse } from '../../types';

export const messagesKey = (peerId: string) => ['messages', peerId];

export const useUsers = () =>
  useQuery({
    queryKey: ['users'],
    queryFn: async () => (await api.get<UsersResponse>('/message/users')).data,
  });

export const useMessages = (peerId: string) =>
  useQuery({
    queryKey: messagesKey(peerId),
    queryFn: async () => {
      const { data } = await api.get<{ messages: Message[] }>(`/message/${peerId}`);
      return data.messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },
  });
