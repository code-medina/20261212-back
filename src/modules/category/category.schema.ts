import z from 'zod';

export const CategorySchema = z.object({
  name: z.string().trim().min(1, 'Nombre de categoria es requerido'),
});
export type CategoryType = z.infer<typeof CategorySchema>;
