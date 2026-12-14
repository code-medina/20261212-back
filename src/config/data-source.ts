// src/config/data-source.ts
import { join } from 'node:path';
import { DataSource } from 'typeorm';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL!,
  synchronize: false,
  schema: 'public',
  ssl: { rejectUnauthorized: false },
  logging: process.env.NODE_ENV === 'development',

  // entities: [path.join(import.meta.dirname, '../modules/**/*.entity.{ts,js}')],
  //    entities: [join(process.cwd(), "src", "entities", "**/*{.js,.ts}")],
  entities: [join(import.meta.dirname, '../entities/*.entity.{ts,js}')],
  migrations: [join(import.meta.dirname, '../database/migrations/*.{ts,js}')],
});
