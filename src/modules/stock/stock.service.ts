import type { EntityManager } from 'typeorm';
import { AppDataSource } from '../../config/data-source.js';
import { StockMovement } from '../../entities/stock-movement.entity.js';
import type { RegisterMovementDto } from './stock.schema.js';
import { Product } from '../../entities/product.entity.js';
import { NotFoundError } from '../../shared/errors/notFoundError.js';
import { BadRequestError } from '../../shared/errors/badRequestError.js';

export class StockService {
  // 1. El método público SÍ tiene el manager opcional (por si lo llama SaleService)
  async registerMovement(data: RegisterMovementDto, externalManager?: EntityManager) {
    if (externalManager) {
      // Ya viene dentro de una transacción (desde SaleService)
      return this.executeRegister(data, externalManager);
    }

    // No viene de una venta: creamos un manager de transacción nuevo aquí mismo
    return AppDataSource.transaction(async (newManager) => {
      return this.executeRegister(data, newManager);
    });
  }

  // 2. El método privado SIEMPRE recibe un manager obligatorio (nunca usa AppDataSource)
  private async executeRegister(data: RegisterMovementDto, manager: EntityManager) {
    // Siempre sacas los repositorios del manager de la transacción:
    const movementRepo = manager.getRepository(StockMovement);
    const productRepo = manager.getRepository(Product);

    const product = await productRepo.findOne({
      where: { id: data.productId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!product) throw new NotFoundError('Producto no encontrado');

    const quantity = data.quantity;
    const type = data.type;
    if (type === 'IN') {
      product.stock += quantity;
    } else if (type === 'OUT') {
      if (product.stock < quantity) {
        throw new BadRequestError(
          `Stock insuficiente para ${product.name}. Disponible: ${product.stock}`,
        );
      }
      product.stock -= data.quantity;
    } else if (type === 'ADJUSTMENT') {
      // ADJUSTMENT fija el stock exacto tras un inventario físico
      product.stock = data.quantity;
    }

    const productUpdated = await productRepo.save(product);
    console.log(productUpdated);

    const newMovemente = movementRepo.create(data);
    const movement = movementRepo.save(newMovemente);
    return { movement, productUpdated };
  }
}
