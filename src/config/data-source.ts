import 'dotenv/config';
import { DataSource } from 'typeorm';
import { join } from 'node:path';
export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL!,
  synchronize: false,
  schema: 'public',
  ssl: true,
  logging: process.env.NODE_ENV === 'development',
  entities: [join(import.meta.dirname, '../entities/*.entity.{ts,js}')],
  migrations: [join(import.meta.dirname, '../database/migrations/*.{ts,js}')],
});
