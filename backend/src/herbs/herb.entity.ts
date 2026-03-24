import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('herbs')
export class Herb {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index({ unique: true }) @Column({ length: 50 }) name: string;
  @Column({ name: 'latin_name', length: 100, nullable: true }) latinName?: string;
  @Index() @Column({ length: 100 }) pinyin: string;
  @Column('text', { array: true, default: [] }) alias: string[];
  @Index() @Column({ length: 50 }) category: string;
  @Column({ type: 'enum', enum: ['寒','微寒','凉','平','温','微温','热'] }) nature: string;
  @Column('text', { array: true, default: [] }) flavors: string[];
  @Column('text', { array: true, default: [] }) meridians: string[];
  @Column('text', { array: true, default: [] }) functions: string[];
  @Column('text', { array: true, default: [] }) indications: string[];
  @Column({ length: 50, nullable: true }) dosage?: string;
  @Column({ type: 'text', array: true, default: [] }) contraindications: string[];
  @Column({ name: 'processing_methods', type: 'text', array: true, default: [] }) processingMethods: string[];
  @Column({ name: 'image_url', length: 500, nullable: true }) imageUrl?: string;
  @Column('text', { array: true, default: [] }) tags: string[];
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}