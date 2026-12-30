# Chat app frontend

React, TypeScript, Vite, React Router, React Hook Form, Zod, TanStack Query, Socket.io and Tailwind.
Backend: https://github.com/moizdevs/chatapp

## 1. Fix the backend first

The unpatched backend cannot list users, returns an error on every send and lets anyone
listen to another user's live messages. From the backend repository root:

```bash
git apply /path/to/backend-fixes.patch
cd backend && npm install && npm run dev
```

Create `backend/.env` with your own values:

```
MONGO_URI_LOCAL=
JWT_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

## 2. Run the frontend

Needs Node 22.12 or newer.

```bash
npm install
npm run dev        # http://localhost:5173, proxies to the backend on port 5000
npm run build      # production files in dist/
```

## Configuration

| Setting | Where |
|---|---|
| Backend origin (production) | `VITE_API_BASE_URL` in `.env` |
| Token storage key | `VITE_TOKEN_KEY` in `.env` |
| Colors and font | `@theme` in `src/index.css` |

In production, serve `dist/` with a fallback to `index.html`. One origin with a reverse
proxy for `/api` and `/socket.io` is simplest.

## Known limits (backend)

- Live updates reach only one tab or device per user.
- No message pagination, typing indicators, read receipts or password reset.
- No server-side password rules or rate limiting; CORS is open to any origin.
- Any signed-in user can mark any message as seen if they know its ID.
- The session token is kept in `localStorage`, which script injection could read.
