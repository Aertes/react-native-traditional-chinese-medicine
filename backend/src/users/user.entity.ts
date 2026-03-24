import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index({ unique: true }) @Column({ length: 255 }) email: string;
  @Column({ length: 100 }) name: string;
  @Column({ name: 'password_hash', length: 255, nullable: true, select: false }) passwordHash?: string;
  @Column({ name: 'avatar_url', length: 500, nullable: true }) avatarUrl?: string;
  @Column({ type: 'enum', enum: ['student','practitioner','enthusiast'], default: 'enthusiast' }) role: string;
  @Column({ name: 'streak_days', default: 0 }) streakDays: number;
  @Column({ name: 'last_active', type: 'date', nullable: true }) lastActive?: Date;
  @Column({ type: 'jsonb', default: '{}' }) settings: Record<string, any>;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}