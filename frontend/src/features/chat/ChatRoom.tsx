import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Avatar } from '../../components/Avatar';
import { ArrowLeftIcon } from 'lucide-react';
import { ErrorState, Spinner } from '../../components/Status';
import { api } from '../../lib/api';
import type { Message } from '../../types';
import { useSocket } from '../socket/SocketContext';
import { MessageInput } from './MessageInput';
import { MessageList } from './MessageList';
import { messagesKey, useMessages, useUsers } from './queries';

export function ChatRoom() {
  const { userId: peerId = '' } = useParams();
  const { socket, online } = useSocket();
  const queryClient = useQueryClient();
  const peer = useUsers().data?.users.find((u) => u._id === peerId);
  const { data, error, isPending, refetch, dataUpdatedAt } = useMessages(peerId);

  // Fetching a conversation marks it as read on the server, so refresh the badges.
  useEffect(() => {
    if (dataUpdatedAt) void queryClient.invalidateQueries({ queryKey: ['users'] });
  }, [peerId, dataUpdatedAt > 0, queryClient]);

  useEffect(() => {
    const onMessage = (message: Message) => {
      if (message.senderId !== peerId) return;
      const key = messagesKey(peerId);
      if (!queryClient.getQueryData(key)) {
        void queryClient.invalidateQueries({ queryKey: key });
        return;
      }
      queryClient.setQueryData<Message[]>(key, (old = []) =>
        old.some((m) => m._id === message._id) ? old : [...old, message]);
      api.get(`/message/mark/${message._id}`)
        .then(() => queryClient.invalidateQueries({ queryKey: ['users'] }))
        .catch(console.warn);
    };
    socket?.on('newMessage', onMessage);
    return () => { socket?.off('newMessage', onMessage); };
  }, [socket, peerId, queryClient]);

  return (
    <section className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-black/10 bg-white p-3">
        <Link to="/" className="text-primary md:hidden"><ArrowLeftIcon size={20}/></Link>
        {peer && <Avatar user={peer} online={online.has(peerId)} />}
        <div>
          <h1 className="font-semibold">{peer?.fullName ?? 'Chat'}</h1>
          <p className="text-xs opacity-60">{online.has(peerId) ? 'Online' : 'Offline'}</p>
        </div>
      </header>
      {isPending ? <Spinner /> : !data ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <>
          <MessageList messages={data} peerId={peerId} />
          <MessageInput key={peerId} peerId={peerId} />
        </>
      )}
    </section>
  );
}
