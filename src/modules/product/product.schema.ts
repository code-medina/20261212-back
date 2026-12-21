import z from 'zod';
import { generateSku } from '../../shared/utils/generateSku.js';

export const CreateProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre del producto es requerido')
    .max(150, 'Nombre no debe superar los 150 caracteres'),

  // Si no viene, Zod lo convierte directo en null (coincide con string | null de tu entidad)
  description: z.string().trim().nullable().default(null),

  price: z.coerce
    .number('El precio debe ser un número')
    .nonnegative('El precio no puede ser negativo')
    .refine((val) => /^\d{1,10}(\.\d{1,2})?$/.test(val.toString()), {
      message: 'El precio debe tener máximo 10 dígitos enteros y 2 decimales (DECIMAL 12,2)',
    }),

  // Si no viene, Zod asigna 0 (coincide con stock!: number)
  stock: z.coerce
    .number('El stock debe ser un número')
    .int('El stock debe ser un número entero')
    .nonnegative('El stock no puede ser negativo')
    .default(0),

  // Si no viene, Zod ejecuta generarSku() automáticamente
  sku: z
    .string()
    .trim()
    .min(1, 'El sku es obligatorio')
    .max(100, 'sku muy largo (<101)')
    .default(() => generateSku()),

  // Si no viene, Zod lo convierte directo en null (y valida que sea UUID)
  categoryId: z.uuid('El id de categoría debe ser un UUID válido').nullable().default(null),
});

export type CreateProductType = z.infer<typeof CreateProductSchema>;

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
