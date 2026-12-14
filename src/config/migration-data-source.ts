// src/config/migration-data-source.ts
import path from 'node:path';
import { DataSource } from 'typeorm';

export const MigrationDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL_UNPOOLED!,
  schema: 'public',
  ssl: { rejectUnauthorized: false },
  // Busca cualquier archivo *.entity.ts dentro de src/modules/
  //entities: [path.join(import.meta.dirname, '../modules/**/*.entity.{ts,js}')],
  entities: [path.join(import.meta.dirname, '../entities/*.entity.{ts,js}')],
  // Guarda y lee las migraciones en src/database/migrations/
  migrations: [path.join(import.meta.dirname, '../database/migrations/*.{ts,js}')],
});
