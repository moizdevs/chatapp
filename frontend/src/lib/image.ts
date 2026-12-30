import { z } from 'zod';

// Base64 adds about 33% and the server rejects JSON bodies over 5 MB.
const MAX_BYTES = 3.5 * 1024 * 1024;
export const ACCEPTED_IMAGES = 'image/png,image/jpeg,image/webp';

export const imageSchema = z
  .custom<FileList>()
  .optional()
  .refine((f) => !f?.[0] || ACCEPTED_IMAGES.split(',').includes(f[0].type), 'Use a PNG, JPEG or WebP image')
  .refine((f) => !f?.[0] || f[0].size <= MAX_BYTES, 'Image must be 3.5 MB or smaller');

export const toDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Could not read the image'));
    reader.readAsDataURL(file);
  });
