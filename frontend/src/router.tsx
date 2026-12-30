import { createBrowserRouter, Link, useRouteError } from 'react-router-dom';
import { LoginForm } from './features/auth/LoginForm';
import { RegisterForm } from './features/auth/RegisterForm';
import { ChatRoom } from './features/chat/ChatRoom';
import { SettingsPage } from './features/settings/SettingsPage';
import { AppLayout } from './layouts/AppLayout';
import { GuestRoute, ProtectedRoute } from './layouts/guards';

function Notice({ text }: { text: string }) {
  return (
    <div className="grid h-full place-content-center justify-items-center gap-3 p-6 text-center">
      <p>{text}</p>
      <Link to="/" className="text-primary underline">Go home</Link>
    </div>
  );
}

function CrashPage() {
  console.error(useRouteError());
  return <Notice text="Something went wrong." />;
}

export const router = createBrowserRouter([
  {
    errorElement: <CrashPage />,
    children: [
      { element: <GuestRoute />, children: [
        { path: '/login', element: <LoginForm /> },
        { path: '/register', element: <RegisterForm /> },
      ] },
      { element: <ProtectedRoute />, children: [
        { element: <AppLayout />, children: [
          { path: '/', element: <p className="grid h-full place-items-center opacity-60">Select a chat to start messaging.</p> },
          { path: '/chat/:userId', element: <ChatRoom /> },
          { path: '/settings', element: <SettingsPage /> },
        ] },
      ] },
      { path: '*', element: <Notice text="Page not found." /> },
    ],
  },
]);
