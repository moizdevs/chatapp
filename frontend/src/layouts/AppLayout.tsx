import { useState } from 'react';
import { Link, Outlet, useMatch } from 'react-router-dom';
import { LogOut, PanelLeftClose, PanelLeftOpen, Settings } from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../features/auth/AuthContext';
import { ChatList } from '../features/chat/ChatList';
import { SocketProvider, useSocket } from '../features/socket/SocketContext';
import logo from '../lib/logo.png';

function Shell() {
  const { user, signOut } = useAuth();
  const { connected } = useSocket();
  const atHome = !!useMatch('/'); // phones show the list or the page, not both
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-full">
      <aside className={`${atHome ? 'flex' : 'hidden'} w-full flex-col border-r border-black/10 bg-white md:flex md:shrink-0 ${collapsed ? 'md:w-20' : 'md:w-80'}`}>
        <header className="flex items-center justify-between px-3 py-4">
          <div className={`flex items-center gap-2 text-sm font-semibold ${collapsed ? 'md:hidden' : ''}`}>
            <img src={logo} alt="Konnekt" className="h-14 w-40 object-cover" />
          </div>
          <button type="button" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className={`rounded-md ${collapsed ? 'm-3' : 'm-3'} p-2 cursor-pointer text-ink/60 hover:bg-black/5 hover:text-ink`} onClick={() => setCollapsed((value) => !value)}>
            {collapsed ? <PanelLeftOpen size={19} aria-hidden="true" /> : <PanelLeftClose size={19} aria-hidden="true" />}
          </button>
        </header>
        {!connected && <p role="status" className="mx-3 mb-2 rounded-md bg-amber-100 px-3 py-2 text-xs text-amber-900">Connecting to live updates…</p>}
        <div className={`min-h-0 flex-1 ${collapsed ? 'md:hidden' : ''}`}>
          <ChatList />
        </div>
        <footer className="mt-auto border-t border-black/10 p-2">
          <div className="flex items-center gap-2 rounded-md px-1 py-2">
            {user && <Avatar user={user} size="size-8" />}
            <span className={`min-w-0 flex-1 truncate text-sm font-medium ${collapsed ? 'md:hidden' : ''}`}>{user?.fullName}</span>
            <Link to="/settings" aria-label="Settings" title="Settings" className={`cursor-pointer rounded-md p-2 text-primary hover:bg-primary/10 ${collapsed ? 'md:hidden' : ''}`}>
              <Settings size={17} aria-hidden="true" />
            </Link>
            <button type="button" aria-label="Log out" title="Log out" className="cursor-pointer rounded-md p-2 text-primary hover:bg-primary/10" onClick={signOut}>
              <LogOut size={17} aria-hidden="true" />
            </button>
          </div>
        </footer>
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
