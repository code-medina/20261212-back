import { AppDataSource } from '../../config/data-source.js';
import { User } from '../../entities/user.entity.js';
import { ConflictError } from '../../shared/errors/conflictError.js';

export class UserService {
  async createUser(name:string, email: string, neonId: string) {
    const userRepository = AppDataSource.getRepository(User);
    const userRegistered = await userRepository.findOne({ where: { email: email } });
    if (userRegistered) {
      console.log('Usuario ya registrado', userRegistered);
      throw new ConflictError('Usuario ya registrado', 409, { email: email });
    }
    const user = userRepository.create({ name, email, neonId });
    const newUser = await userRepository.save(user);
    console.log('new user service', newUser);
    return newUser;
  }
  async getUser(userId: string) {
    const userRepository = AppDataSource.getRepository(User);
    return await userRepository.findOne({ where: { id: userId } });
  }
}
export const userService = new UserService();
