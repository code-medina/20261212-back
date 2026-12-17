import { AppDataSource } from '../../config/data-source.js';
import { Category } from '../../entities/category.entity.js';
import { ConflictError } from '../../shared/errors/conflictError.js';

export class CategoryService {
  async create(name: string) {
    console.log('create category', name);
    const categoryRepository = AppDataSource.getRepository(Category);

    const categoryRegistered = await categoryRepository.findOne({ where: { name: name } });
    if (categoryRegistered) throw new ConflictError('Category already exists');
    const category = categoryRepository.create({ name });
    return await categoryRepository.save(category);
  }
  async getAll() {
    console.log('lista de categorias');
    const categoryRepository = AppDataSource.getRepository(Category);
    return await categoryRepository.find();
  }
}
export const categoryService = new CategoryService();
