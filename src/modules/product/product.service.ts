import type { CreateProductType } from './product.schema.js';
import { AppDataSource } from '../../config/data-source.js';

import { Product } from '../../entities/product.entity.js';
import { generateSku } from '../../shared/utils/generateSku.js';
import { ConflictError } from '../../shared/errors/conflictError.js';
import type { PaginationQuery } from '../../shared/paginations/pagination.schema.js';

export class ProductService {
  constructor() {}

  async getAll(paginationQuery: PaginationQuery) {
    const { limit, page } = paginationQuery;
    const skip = (page - 1) * limit;

    const repository = AppDataSource.getRepository(Product);
    const [products, count] = await repository.findAndCount({
      where: { active: true },
      order: { createdAt: 'DESC' }, // Siempre ordena para evitar registros repetidos entre páginas
      skip,
      take: limit,
    });
    const totalPages = Math.ceil(count / limit);

    return {
      data: products,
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
  async create(data: CreateProductType) {
    const repository = AppDataSource.getRepository(Product);
    let sku = data.sku;

    if (sku) {
      // Si el usuario mandó un SKU manual, verificamos y lanzamos error si ya existe
      const exists = await repository.existsBy({ sku });
      if (exists) {
        throw new ConflictError(`El SKU "${sku}" ya está registrado.`); // O tu clase personalizada AppError / HttpError
      }
    } else {
      // Si no mandó SKU, generamos uno y garantizamos que esté libre (con límite de intentos)
      let attempts = 0;
      do {
        if (++attempts > 5) {
          throw new ConflictError('No se pudo generar un SKU único tras varios intentos.');
        }
        sku = generateSku();
      } while (await repository.existsBy({ sku }));
    }
    const newProduct = repository.create({ ...data, sku });
    return repository.save(newProduct);
  }
}
export const productService = new ProductService();
