import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('formulas')
export class Formula {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Index({ unique: true }) @Column({ length: 100 }) name: string;
  @Index() @Column({ length: 150, nullable: true }) pinyin?: string;
  @Column({ length: 100, nullable: true }) source?: string; // 《伤寒论》等出处
  @Index() @Column({ length: 50 }) category: string; // 补气、清热等分类
  
  // 组成药物（JSON 格式）
  @Column('jsonb', { nullable: true }) composition: Array<{
    herbId: string;
    herbName: string;
    role: '君' | '臣' | '佐' | '使';
    dosage: string;
    processing?: string;
  }>;

  @Column('text', { array: true, default: [] }) functions: string[]; // 功效
  @Column('text', { array: true, default: [] }) indications: string[]; // 主治
  @Column('text', { array: true, default: [] }) contraindications: string[]; // 禁忌
  @Column({ type: 'text', nullable: true }) method?: string; // 用法用量
  @Column({ type: 'text', nullable: true }) notes?: string; // 服用注意事项
  @Column('text', { array: true, default: [] }) tags: string[];
  
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}
