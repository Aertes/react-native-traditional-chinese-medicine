import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { DiagnosisSession } from './diagnosis-session.entity';

@Entity('diagnosis_messages')
export class DiagnosisMessage {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne(() => DiagnosisSession, s => s.messages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'session_id' })
  session: DiagnosisSession;
  @Column({ name: 'session_id' }) sessionId: string;
  @Column({ type: 'enum', enum: ['user','assistant','system'] }) role: string;
  @Column('text') content: string;
  @Column({ name: 'tokens_used', nullable: true }) tokensUsed?: number;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
}