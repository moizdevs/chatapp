import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import type { z } from 'zod';
import { api } from '../../lib/api';
import { ACCEPTED_IMAGES, toDataUrl } from '../../lib/image';
import { Paperclip, SendHorizontal } from 'lucide-react'; 
import { messagesKey } from './queries';
import { messageSchema } from './schemas';

export function MessageInput({ peerId }: { peerId: string }) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, resetField, control, formState: { errors } } =
    useForm({ resolver: zodResolver(messageSchema), defaultValues: { text: '' } });
  const file = useWatch({ control, name: 'image' })?.[0];

  const send = useMutation({
    mutationFn: async ({ text, image }: z.output<typeof messageSchema>) => {
      const dataUrl = image?.[0] ? await toDataUrl(image[0]) : undefined;
      await api.post(`/message/send/${peerId}`, { text, image: dataUrl }, { timeout: 60000 });
    },
    onSuccess: () => reset(),
    // Refetch even on failure: the server may have saved the message. Never auto-retry.
    onSettled: () => queryClient.invalidateQueries({ queryKey: messagesKey(peerId) }),
  });

  const error = errors.text?.message ?? errors.image?.message ?? send.error?.message;

  return (
    <form onSubmit={handleSubmit((v) => { if (!send.isPending) send.mutate(v); })} className="border-t border-black/10 bg-white p-3">
      {error && <p role="alert" className="error mb-2">{error}</p>}
      {file && (
        <p className="mb-2 flex gap-2 text-sm">
          <span className="truncate">{file.name}</span>
          <button type="button" className="text-primary underline" onClick={() => resetField('image')}>Remove</button>
        </p>
      )}
      <div className="flex items-center gap-2">
        <label className="cursor-pointer rounded-lg border border-black/15 px-3 py-3 text-sm focus-within:outline-2 focus-within:outline-primary">
          <Paperclip size={18} />
          <input type="file" accept={ACCEPTED_IMAGES} className="sr-only" {...register('image')} />
        </label>
        <input {...register('text')} aria-label="Message" placeholder="Type a message" autoComplete="off" readOnly={send.isPending} className="field min-w-0 flex-1" />
        <button className="btn" disabled={send.isPending}><SendHorizontal size={18} /></button>
      </div>
    </form>
  );
}
