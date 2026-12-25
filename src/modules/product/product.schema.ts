import z from 'zod';
import { generateSku } from '../../shared/utils/generateSku.js';
import { PaginationQuerySchema } from '../../shared/paginations/pagination.schema.js';

export const ProductQuerySchema = PaginationQuerySchema.extend({
  active: z
    .enum(['true', 'false'])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === 'true')),
  search: z.string().trim().min(1).optional(),
});

export type ProductQuery = z.infer<typeof ProductQuerySchema>;

export const ProductIdSchema = z.object({
  id: z.uuid(), // o z.string().min(1)
});
export type ProductId = z.infer<typeof ProductIdSchema>;

// 1. Base con las validaciones puras (sin .default())
const BaseProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre del producto es requerido')
    .max(150, 'Nombre no debe superar los 150 caracteres'),

  description: z.string().trim().nullable(),

  price: z.coerce
    .number('El precio debe ser un número')
    .nonnegative('El precio no puede ser negativo')
    .refine((val) => /^\d{1,10}(\.\d{1,2})?$/.test(val.toString()), {
      message: 'El precio debe tener máximo 10 dígitos enteros y 2 decimales (DECIMAL 12,2)',
    }),

  stock: z.coerce
    .number('El stock debe ser un número')
    .int('El stock debe ser un número entero')
    .nonnegative('El stock no puede ser negativo'),

  sku: z.string().trim().min(1, 'El sku es obligatorio').max(100, 'sku muy largo (<101)'),

  categoryId: z.uuid('El id de categoría debe ser un UUID válido').nullable(),
});

// 2. Create: le agregás los defaults solo a la creación
export const CreateProductSchema = BaseProductSchema.extend({
  description: BaseProductSchema.shape.description.default(null),
  stock: BaseProductSchema.shape.stock.default(0),
  sku: BaseProductSchema.shape.sku.default(() => generateSku()),
  categoryId: BaseProductSchema.shape.categoryId.default(null),
});

export type CreateProductType = z.infer<typeof CreateProductSchema>;

// 3. Update: todo opcional, sin defaults y exigiendo al menos 1 campo
export const UpdateProductSchema = BaseProductSchema.partial()
  .extend({
    // Opcional: si también querés permitir activar/desactivar desde el edit
    active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debés enviar al menos un campo para actualizar',
  });

export type UpdateProductType = z.infer<typeof UpdateProductSchema>;

/*   id!: string;

  @Column({ type: 'varchar', length: 150 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  price!: number;

  @Column({ type: 'integer', default: 0 })
  stock!: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  sku!: string;

  @Column({ type: 'uuid', nullable: true })
  categoryId!: string | null;

  @ManyToOne(() => Category, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'categoryId' })
  category!: Category | null;

  @Column({ type: 'boolean', default: true })
  active!: boolean;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt!: Date;
 */
