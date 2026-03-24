import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { DiagnosisMessage } from './diagnosis-message.entity';

@Entity('diagnosis_sessions')
export class DiagnosisSession {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'device_id', length: 100, nullable: true }) deviceId?: string;
  @Column({ type: 'enum', enum: ['active','completed','archived'], default: 'active' }) status: string;
  @Column('text', { array: true, default: [] }) symptoms: string[];
  @Column({ name: 'diagnosis_result', type: 'jsonb', nullable: true }) diagnosisResult?: Record<string, any>;
  @OneToMany(() => DiagnosisMessage, msg => msg.session, { cascade: true }) messages: DiagnosisMessage[];
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}