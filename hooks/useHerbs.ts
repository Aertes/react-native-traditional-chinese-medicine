// ═══════════════════════════════════════════════════
//  React Query Hooks — 药材
// ═══════════════════════════════════════════════════
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import axios from 'axios';
import type { Herb, SearchResult } from '../types';

const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Query Keys（类型安全）────────────────────────
export const herbKeys = {
  all:      () => ['herbs'] as const,
  list:     (params: HerbListParams) => ['herbs', 'list', params] as const,
  detail:   (id: string) => ['herbs', 'detail', id] as const,
  search:   (q: string) => ['herbs', 'search', q] as const,
};

export interface HerbListParams {
  page?: number;
  limit?: number;
  category?: string;
  nature?: string;
  query?: string;
}

interface PaginatedHerbs {
  data: Herb[];
  total: number;
  page: number;
  totalPages: number;
}

// ── 药材列表 ──────────────────────────────────────
export function useHerbList(params: HerbListParams = {}) {
  return useQuery({
    queryKey: herbKeys.list(params),
    queryFn: async () => {
      const { data } = await api.get<PaginatedHerbs>('/api/herbs', { params });
      return data;
    },
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 10,
  });
}

// ── 药材详情 ──────────────────────────────────────
export function useHerbDetail(id: string) {
  return useQuery({
    queryKey: herbKeys.detail(id),
    queryFn: async () => {
      const { data } = await api.get<Herb>(`/api/herbs/${id}`);
      return data;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 30,
  });
}

// ── 搜索 ──────────────────────────────────────────
export function useHerbSearch(query: string) {
  return useQuery({
    queryKey: herbKeys.search(query),
    queryFn: async () => {
      const { data } = await api.get<SearchResult[]>('/api/search', {
        params: { q: query, type: 'herb' },
      });
      return data;
    },
    enabled: query.length >= 2,
    staleTime: 1000 * 30,
  });
}
