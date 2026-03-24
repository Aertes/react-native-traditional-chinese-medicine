import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Herb } from '../herbs/herb.entity';

export interface SearchResult {
  type: 'herb' | 'formula' | 'acupoint';
  id: string;
  name: string;
  subtitle: string;
  relevance: number;
}

@Injectable()
export class SearchService {
  constructor(@InjectRepository(Herb) private readonly herbRepo: Repository<Herb>) {}

  async globalSearch(query: string): Promise<SearchResult[]> {
    if (!query || query.length < 1) return [];

    const herbs = await this.herbRepo
      .createQueryBuilder('h')
      .select(['h.id', 'h.name', 'h.category', 'h.nature'])
      .where('h.name ILIKE :q OR h.pinyin ILIKE :q OR :q = ANY(h.alias)', { q: `%${query}%` })
      .limit(10)
      .getMany();

    return herbs.map(h => ({
      type: 'herb' as const,
      id: h.id,
      name: h.name,
      subtitle: `${h.nature}性 · ${h.category}`,
      relevance: h.name.includes(query) ? 1.0 : 0.7,
    })).sort((a, b) => b.relevance - a.relevance);
  }
}