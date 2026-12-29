import * as z from 'zod';
import { PaginationQuerySchema } from '../../shared/paginations/pagination.schema.js';

// Schema para el endpoint POST /stock-movements
export const CreateStockMovementSchema = z
  .object({
    productId: z.uuid('ID de producto inválido'),
    type: z.enum(['IN', 'OUT', 'ADJUSTMENT']),
    // Si es ADJUSTMENT, permitimos 0 (por si el conteo físico da 0). Si es IN/OUT, debe ser >= 1.
    quantity: z.number().int().min(0, 'La cantidad no puede ser negativa'),
    description: z.string().max(255).optional().nullable(),
  })
  .refine(
    (data) => {
      if (data.type !== 'ADJUSTMENT' && data.quantity <= 0) {
        return false;
      }
      return true;
    },
    {
      message: 'Para movimientos IN o OUT, la cantidad debe ser mayor a 0',
      path: ['quantity'],
    },
  );

export type CreateStockMovementHttpDto = z.infer<typeof CreateStockMovementSchema>;
// Tipo para el servicio (agrega userId que viene del token)
export type RegisterMovementDto = CreateStockMovementHttpDto & {
  userId: string;
};
export const StockIdSchema = z.object({
  productId: CreateStockMovementSchema.shape.productId,
});

export type StockId = z.infer<typeof StockIdSchema>;

export const StockQuerySchema = PaginationQuerySchema.extend({
  search: z.string().trim().min(1).optional(),
});
export type StockQueryType = z.infer<typeof StockQuerySchema>;
