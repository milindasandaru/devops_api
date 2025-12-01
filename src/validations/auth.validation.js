import zod from 'zod';

export const registerSchema = zod.object({
  body: zod.object({
    name: zod
      .string()
      .min(2, 'Name must be at least 2 characters long')
      .max(255)
      .trim(),
    email: zod.email().max(255).toLowerCase().trim(),
    password: zod
      .string()
      .min(6, 'Password must be at least 6 characters long')
      .max(128)
      .toLowerCase()
      .trim(),
    role: zod.enum(['user', 'admin']).optional(),
  }),
});

export const SignInSchema = zod.object({
  body: zod.object({
    email: zod.email().max(255).toLowerCase().trim(),
    password: zod.string().min(1),
  }),
});
