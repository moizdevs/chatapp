import { useState } from 'react';
import { NavLink, useParams } from 'react-router-dom';
import { Search } from 'lucide-react';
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
    .sort((a, b) => Number(online.has(b._id)) - Number(online.has(a._id)) || unread(b._id) - unread(a._id) || a.fullName.localeCompare(b.fullName));

  return (
    <nav aria-label="Chats" className="flex h-full min-h-0 flex-col">
      <label className="mx-3 mb-4 flex items-center gap-2 rounded-md border border-black/10 bg-surface px-3 py-2 text-ink/50 focus-within:ring-1 focus-within:ring-primary">
        <Search size={17} aria-hidden="true" />
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search chats" aria-label="Search chats" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink/45" />
      </label>
      <div className="px-4 pb-2 text-xs font-medium text-ink/50">Your chats</div>
      {users.length === 0 && <p className="p-4 text-center text-sm text-ink/50">No people found.</p>}
      <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {users.map((u) => (
          <li key={u._id}>
            <NavLink to={`/chat/${u._id}`} className={({ isActive }) => `flex items-center gap-3 rounded-md px-2 py-2 text-ink hover:bg-primary/5 ${isActive ? 'bg-primary/10' : ''}`}>
              <Avatar user={u} online={online.has(u._id)} size="size-8" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{u.fullName}</span>
                <span className="block truncate text-xs text-ink/50">{online.has(u._id) ? 'Online' : u.bio || 'Offline'}</span>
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
