import { z } from 'zod';

// Expect the request body to be the top-level object (e.g. { email, password })
// This matches common client usage and avoids confusion when controller
// middleware wraps the body differently.
export const registerSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters long')
    .max(255)
    .optional()
    .transform(s => (s ? s.trim() : '')),
  email: z
    .string()
    .email('Invalid email address')
    .max(255)
    .transform(s => s.toLowerCase().trim()),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters long')
    .max(128)
    .transform(s => s.trim()),
  role: z.enum(['user', 'admin']).optional(),
});

export const SignInSchema = z.object({
  email: z
    .string()
    .email('Invalid email address')
    .max(255)
    .transform(s => s.toLowerCase().trim()),
  password: z.string().min(1, 'Password is required'),
});
