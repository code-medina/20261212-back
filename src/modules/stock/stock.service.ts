import { ILike, type EntityManager, type FindManyOptions, type FindOptionsWhere } from 'typeorm';
import { AppDataSource } from '../../config/data-source.js';
import { StockMovement } from '../../entities/stock-movement.entity.js';
import type { RegisterMovementDto, StockQueryType } from './stock.schema.js';
import { Product } from '../../entities/product.entity.js';
import { NotFoundError } from '../../shared/errors/notFoundError.js';
import { BadRequestError } from '../../shared/errors/badRequestError.js';
import type { ProductId } from '../product/product.schema.js';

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
    const movement = await movementRepo.save(newMovemente);
    return { movement, productUpdated };
  }
  async getAll(query: StockQueryType) {
    const { limit, page, search } = query;
    console.log('limit', limit);
    console.log('page', page);
    console.log('search', search);
    const skip = (page - 1) * limit;
    const repo = AppDataSource.getRepository(StockMovement);
    const options: FindManyOptions<StockMovement> = {
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
      //relations:{user:true,product:true}
    };
    if (search) {
      options.where = { type: ILike(`%${search}%`) as unknown as StockMovement['type'] };
    }

    const [movements, count] = await repo.findAndCount(options);
    const totalPages = Math.ceil(count / limit);

    return {
      data: movements,
      meta: {
        total: count,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }
  async getByProduct(query: StockQueryType, productId: string) {
    const { limit, page, search } = query;
    const skip = (page - 1) * limit;
    const repo = AppDataSource.getRepository(StockMovement);

    const where: FindOptionsWhere<StockMovement> = {};

    if (search) {
      where.type = ILike(`%${search}%`) as unknown as StockMovement['type'];
    }

    if (productId) {
      where.productId = productId;
    }
    const options: FindManyOptions<StockMovement> = {
      where,
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
      relations: { product: true },
    };
    const [movements, count] = await repo.findAndCount(options);
    const totalPages = Math.ceil(count / limit);
    return {
      meta: {
        page,
        limit,
        totalPages,
        total: count,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      data: movements,
    };
  }
}
export const stockService = new StockService();
