import { z } from 'zod';

//const IdSchema = z.string().trim().min(1, 'Invalid uuid');

export const CreateUserSchema = z.object({
  name: z.string().trim().min(2, 'El nombre es obligatorio'),
  // Ya NO pides neonId aquí porque lo saca el backend del token
});

/* export const CreateUserSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
  neonId: IdSchema,
  email: z.email('Email inválido').max(150),
}); */
export type CreateUserType = z.infer<typeof CreateUserSchema>;
