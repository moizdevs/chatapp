import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

// Length rules are client policy; the server does not enforce them.
export const registerSchema = loginSchema.extend({
  fullName: z.string().trim().min(2, 'Enter at least 2 characters').max(50, 'Keep it under 50 characters'),
  password: z.string().min(8, 'Use at least 8 characters').max(72, 'Use at most 72 characters'),
});
