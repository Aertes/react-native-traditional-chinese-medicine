import { Injectable, NotFoundException } from '@nestjs/common';
import { Herb } from './herb.entity';
import { HerbQueryDto } from './dto/herb-query.dto';

const herbsMemoryStore: Map<string, Herb> = new Map();

function initializeSampleHerbs() {
  if (herbsMemoryStore.size > 0) return;
  
  const sampleHerbs: Herb[] = [
    {
      id: 'herb_001',
      name: '人参',
      pinyin: 'rensha',
      alias: [],
      category: '补气药',
      nature: '温',
      flavors: ['甘', '微苦'],
      meridians: ['脾', '肺'],
      functions: ['大补元气', '复脉固脱', '补脾益肺'],
      indications: ['元气虚脱', '脾气不足', '肺气虚'],
      contraindications: ['肾虚火旺', '邪气盛'],
      dosage: '6-9g',
      processingMethods: ['生用', '蒸用'],
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'herb_002',
      name: '黄芪',
      pinyin: 'huangqi',
      alias: [],
      category: '补气药',
      nature: '温',
      flavors: ['甘'],
      meridians: ['脾', '肺'],
      functions: ['补气升阳', '固表止汗', '利水消肿'],
      indications: ['气虚乏力', '表虚自汗'],
      contraindications: ['邪气盛', '阴虚火旺'],
      dosage: '9-15g',
      processingMethods: ['生用'],
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  sampleHerbs.forEach(herb => {
    herbsMemoryStore.set(herb.id, herb);
  });
}

@Injectable()
export class HerbsService {
  constructor() {
    initializeSampleHerbs();
  }

  async findAll(dto: HerbQueryDto) {
    const { page = 1, limit = 10, query, category, nature, meridian } = dto;
    let items = Array.from(herbsMemoryStore.values());

    if (category) items = items.filter(h => h.category === category);
    if (nature) items = items.filter(h => h.nature === nature);
    if (query) items = items.filter(h => h.name.includes(query) || h.pinyin.includes(query));
    if (meridian) items = items.filter(h => (h.meridians || []).includes(meridian));

    const total = items.length;
    items = items.sort((a, b) => a.name.localeCompare(b.name));
    const start = (page - 1) * limit;
    const data = items.slice(start, start + limit);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string): Promise<Herb> {
    const herb = herbsMemoryStore.get(id);
    if (!herb) throw new NotFoundException(`药材 ${id} 不存在`);
    return herb;
  }

  async findByCategory(category: string): Promise<Herb[]> {
    return Array.from(herbsMemoryStore.values())
      .filter(h => h.category === category)
      .map(({ id, name, pinyin, nature, flavors, meridians }) => ({ id, name, pinyin, nature, flavors, meridians } as Herb))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async getCategories(): Promise<string[]> {
    const categories = new Set(Array.from(herbsMemoryStore.values()).map(h => h.category));
    return Array.from(categories).sort();
  }
}
