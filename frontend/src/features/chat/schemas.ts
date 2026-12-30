import { z } from 'zod';
import { imageSchema } from '../../lib/image';

export const messageSchema = z
  .object({ text: z.string().trim().max(2000, 'Keep messages under 2000 characters'), image: imageSchema })
  .refine((v) => v.text || v.image?.length, { path: ['text'], message: 'Type a message or attach an image' });
