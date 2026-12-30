import { z } from 'zod';
import { imageSchema } from '../../lib/image';

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter at least 2 characters').max(50, 'Keep it under 50 characters'),
  bio: z.string().max(160, 'Keep it under 160 characters'),
  image: imageSchema,
});
