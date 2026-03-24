import { Injectable, NotFoundException } from '@nestjs/common';
import { Formula } from './formula.entity';
import { CreateFormulaDto, UpdateFormulaDto, FormulaQueryDto } from './dto/create-formula.dto';

// 内存存储（开发环境）
const formulasMemoryStore: Map<string, Formula> = new Map();

// 初始化样本数据
function initializeSampleData() {
  if (formulasMemoryStore.size > 0) return;

  const sampleFormulas: Formula[] = [
    {
      id: 'formula_001',
      name: '六君子汤',
      category: '健脾益气',
      composition: [
        { herbId: 'herb_001', herbName: '人参', role: '君', dosage: '9g' },
        { herbId: '', herbName: '白术', role: '臣', dosage: '9g' },
        { herbId: '', herbName: '茯苓', role: '臣', dosage: '9g' },
        { herbId: '', herbName: '甘草', role: '佐', dosage: '6g' },
        { herbId: '', herbName: '半夏', role: '佐', dosage: '6g' },
        { herbId: '', herbName: '陈皮', role: '使', dosage: '6g' },
      ],
      indications: ['脾胃虚弱', '食少腹胀', '体倦乏力'],
      contraindications: ['阴虚火旺'],
      functions: [],
      tags: [],
      method: '水煎服',
      notes: '日1剂，分2次温服',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'formula_002',
      name: '四君子汤',
      category: '补气健脾',
      composition: [
        { herbId: 'herb_001', herbName: '人参', role: '君', dosage: '9g' },
        { herbId: '', herbName: '白术', role: '臣', dosage: '9g' },
        { herbId: '', herbName: '茯苓', role: '臣', dosage: '9g' },
        { herbId: '', herbName: '甘草', role: '佐', dosage: '6g' },
      ],
      indications: ['脾胃虚弱', '气血不足'],
      contraindications: ['湿热内阻'],
      functions: [],
      tags: [],
      method: '水煎服',
      notes: '日1剂，分2次温服',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  sampleFormulas.forEach(formula => {
    formulasMemoryStore.set(formula.id, {
      ...formula,
      composition: JSON.stringify(formula.composition),
      indications: JSON.stringify(formula.indications),
      contraindications: JSON.stringify(formula.contraindications),
    } as any);
  });
}

@Injectable()
export class FormulasService {
  constructor() {
    initializeSampleData();
  }

  async create(dto: CreateFormulaDto): Promise<Formula> {
    const id = `formula_${Date.now()}`;
    const formula: Formula = {
      id,
      ...dto,
      composition: JSON.stringify(dto.composition),
      indications: JSON.stringify(dto.indications),
      contraindications: JSON.stringify(dto.contraindications),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any;

    formulasMemoryStore.set(id, formula);
    return this.formatOutput(formula);
  }

  async findAll(dto: FormulaQueryDto) {
    const { page = 1, limit = 10, query, category } = dto;
    const allFormulas = Array.from(formulasMemoryStore.values());

    let filtered = allFormulas;
    if (category) {
      filtered = filtered.filter(f => f.category === category);
    }
    if (query) {
      filtered = filtered.filter(f => f.name.includes(query));
    }

    const sorted = filtered.sort((a, b) => a.name.localeCompare(b.name));
    const start = (page - 1) * limit;
    const data = sorted.slice(start, start + limit).map(f => this.formatOutput(f));

    return {
      data,
      total: filtered.length,
      page,
      limit,
      totalPages: Math.ceil(filtered.length / limit),
    };
  }

  async findOne(id: string): Promise<Formula> {
    const formula = formulasMemoryStore.get(id);
    if (!formula) {
      throw new NotFoundException(`方剂 ${id} 不存在`);
    }
    return this.formatOutput(formula);
  }

  async findByCategory(category: string): Promise<Formula[]> {
    return Array.from(formulasMemoryStore.values())
      .filter(f => f.category === category)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(f => this.formatOutput(f));
  }

  async update(id: string, dto: UpdateFormulaDto): Promise<Formula> {
    await this.findOne(id);
    const formula = formulasMemoryStore.get(id)!;
    const updated: Formula = {
      ...formula,
      ...dto,
      composition: dto.composition ? JSON.stringify(dto.composition) : formula.composition,
      indications: dto.indications ? JSON.stringify(dto.indications) : formula.indications,
      contraindications: dto.contraindications ? JSON.stringify(dto.contraindications) : formula.contraindications,
      updatedAt: new Date(),
    } as any;

    formulasMemoryStore.set(id, updated);
    return this.formatOutput(updated);
  }

  async remove(id: string): Promise<void> {
    if (!formulasMemoryStore.has(id)) {
      throw new NotFoundException(`方剂 ${id} 不存在`);
    }
    formulasMemoryStore.delete(id);
  }

  async getCategories(): Promise<string[]> {
    const categories = new Set(
      Array.from(formulasMemoryStore.values()).map(f => f.category)
    );
    return Array.from(categories);
  }

  private formatOutput(formula: any): Formula {
    return {
      ...formula,
      composition: typeof formula.composition === 'string' 
        ? JSON.parse(formula.composition) 
        : formula.composition,
      indications: typeof formula.indications === 'string'
        ? JSON.parse(formula.indications)
        : formula.indications,
      contraindications: typeof formula.contraindications === 'string'
        ? JSON.parse(formula.contraindications)
        : formula.contraindications,
    };
  }
}
