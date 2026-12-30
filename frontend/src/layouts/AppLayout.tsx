import { Link, Outlet, useMatch } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../features/auth/AuthContext';
import { ChatList } from '../features/chat/ChatList';
import { SocketProvider, useSocket } from '../features/socket/SocketContext';

function Shell() {
  const { user, signOut } = useAuth();
  const { connected } = useSocket();
  const atHome = !!useMatch('/'); // phones show the list or the page, not both

  return (
    <div className="flex h-full">
      <aside className={`${atHome ? 'flex' : 'hidden'} w-full flex-col border-r border-black/10 bg-white md:flex md:w-80 md:shrink-0`}>
        <header className="flex items-center gap-3 border-b border-black/10 p-3">
          {user && <Avatar user={user} />}
          <span className="min-w-0 flex-1 truncate font-semibold">{user?.fullName}</span>
          <Link to="/settings" className="text-sm text-primary">Settings</Link>
          <button type="button" className="text-sm text-primary" onClick={signOut}>Log out</button>
        </header>
        {!connected && <p role="status" className="bg-amber-100 px-3 py-1 text-xs">Connecting to live updates…</p>}
        <ChatList />
      </aside>
      <main className={`${atHome ? 'hidden' : 'block'} min-w-0 flex-1 md:block`}>
        <Outlet />
      </main>
    </div>
  );
}

export function AppLayout() {
  return (
    <SocketProvider>
      <Shell />
    </SocketProvider>
  );
}
