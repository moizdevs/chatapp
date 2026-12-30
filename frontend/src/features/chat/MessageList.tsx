import { useEffect, useRef } from 'react';
import type { Message } from '../../types';

const format = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export function MessageList({ messages, peerId }: { messages: Message[]; peerId: string }) {
  const list = useRef<HTMLOListElement>(null);
  // Block body on purpose: some browsers return a promise from scrollTo.
  const toBottom = () => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  };
  useEffect(toBottom, [messages.length]);

  return (
    <ol ref={list} aria-live="polite" className="flex-1 space-y-2 overflow-y-auto p-4">
      {messages.length === 0 && <li className="text-center text-sm opacity-60">No messages yet. Say hello.</li>}
      {messages.map((m) => {
        const mine = m.senderId !== peerId;
        return (
          <li key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-3 py-2 ${mine ? 'bg-primary text-white' : 'bg-white shadow-sm'}`}>
              {m.image && <img src={m.image} alt="Shared image" onLoad={toBottom} className="mb-1 max-h-64 rounded-lg" />}
              {m.text && <p className="break-words whitespace-pre-wrap">{m.text}</p>}
              <time dateTime={m.createdAt} className="block text-right text-[0.7rem] opacity-70">{format.format(new Date(m.createdAt))}</time>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
