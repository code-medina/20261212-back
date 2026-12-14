import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from './user.entity.js';

@Entity('sales')
export class Sale {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  sellerId!: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'sellerId' })
  seller!: User;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  total!: number;

  @Column({ type: 'enum', enum: ['CASH', 'TRANSFER', 'CARD'] })
  paymentMethod!: 'CASH' | 'TRANSFER' | 'CARD';

  @Column({ type: 'enum', enum: ['COMPLETED', 'CANCELLED'], default: 'COMPLETED' })
  status!: 'COMPLETED' | 'CANCELLED';

  @CreateDateColumn({ type: 'timestamp' })
  createdAt!: Date;
}
