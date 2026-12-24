import type { CreateProductType, UpdateProductType } from './product.schema.js';
import { AppDataSource } from '../../config/data-source.js';

import { Product } from '../../entities/product.entity.js';
import { generateSku } from '../../shared/utils/generateSku.js';
import { ConflictError } from '../../shared/errors/conflictError.js';
import type { ProductQuery } from './product.schema.js';
import { ILike } from 'typeorm';
import { NotFoundError } from '../../shared/errors/notFoundError.js';

export class ProductService {
  constructor() {}

  async softDelete(id: string) {
    const repository = AppDataSource.getRepository(Product);

    // En lugar de .delete(id), actualizamos active a false
    const result = await repository.update(id, { active: false });

    if (result.affected === 0) throw new NotFoundError('producto no encontrado');
    return true;
  }
  async edit(id: string, productEdited: UpdateProductType) {
    const repository = AppDataSource.getRepository(Product);
    const product = await repository.findOne({ where: { id: id } });
    if (!product) throw new NotFoundError('producto no encontrado');
    // 2. Mezclás solo los campos que NO sean undefined
    repository.merge(product, productEdited);

    // 3. Guardás la entidad actualizada
    return await repository.save(product);
  }
  async getById(id: string) {
    const repository = AppDataSource.getRepository(Product);
    return await repository.findOne({ where: { id: id } });
  }

  async getAll(paginationQuery: ProductQuery) {
    const { limit, page, active, search } = paginationQuery;
    const skip = (page - 1) * limit;

    const repository = AppDataSource.getRepository(Product);
    const [products, count] = await repository.findAndCount({
      where: {
        ...(active !== undefined && { active }),
        ...(search && { name: ILike(`%${search}%`) }),
      },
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
  /*
   */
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
