import type { User } from '../types';

export function Avatar({ user, online, size = 'size-10' }: { user: User; online?: boolean; size?: string }) {
  return (
    <span className={`relative inline-block shrink-0 ${size}`}>
      {user.profilePic ? (
        <img src={user.profilePic} alt="" className="size-full rounded-full object-cover" />
      ) : (
        <span aria-hidden className="grid size-full place-items-center rounded-full bg-primary/15 font-semibold text-primary">
          {user.fullName.charAt(0).toUpperCase()}
        </span>
      )}
      {online && <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-white bg-green-500" />}
    </span>
  );
}
