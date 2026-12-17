import z from 'zod';

export const CreateCategorySchema = z.object({
  name: z.string().trim().min(1, 'Nombre de categoria es requerido'),
});
export type CreateCategoryType = z.infer<typeof CreateCategorySchema>;
