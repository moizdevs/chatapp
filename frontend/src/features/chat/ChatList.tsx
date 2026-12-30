import { useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { Avatar } from '../../components/Avatar';
import { ErrorState, Spinner } from '../../components/Status';
import { useSocket } from '../socket/SocketContext';
import { useUsers } from './queries';

export function ChatList() {
  const { userId } = useParams();
  const { online } = useSocket();
  const { data, error, isPending, refetch } = useUsers();
  const [search, setSearch] = useState('');

  if (isPending) return <Spinner />;
  if (!data) return <ErrorState message={error.message} onRetry={() => void refetch()} />;

  const unread = (id: string) => (id === userId ? 0 : (data.unseenMessage[id] ?? 0));
  const users = data.users
    .filter((u) => u.fullName.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => unread(b._id) - unread(a._id) || a.fullName.localeCompare(b.fullName));

  return (
    <nav aria-label="Chats" className="flex min-h-0 flex-1 flex-col">
      <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search people" aria-label="Search people" className="field m-3" />
      {users.length === 0 && <p className="p-4 text-center text-sm opacity-60">No people found.</p>}
      <ul className="flex-1 overflow-y-auto">
        {users.map((u) => (
          <li key={u._id}>
            <NavLink to={`/chat/${u._id}`} className={({ isActive }) => `flex items-center gap-3 px-3 py-2 hover:bg-primary/5 ${isActive ? 'bg-primary/10' : ''}`}>
              <Avatar user={u} online={online.has(u._id)} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{u.fullName}</span>
                <span className="block truncate text-xs opacity-60">{online.has(u._id) ? 'Online' : u.bio || 'Offline'}</span>
              </span>
              {unread(u._id) > 0 && (
                <span aria-label={`${unread(u._id)} unread`} className="rounded-full bg-primary px-2 text-xs font-semibold text-white">{unread(u._id)}</span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
