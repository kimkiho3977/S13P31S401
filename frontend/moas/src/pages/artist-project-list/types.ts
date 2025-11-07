// src/pages/artist-project-list/types.ts

export type ProjectStatus = 'recruiting' | 'closed';
export type ContractStatus = 'ongoing' | 'pending' | 'settled';
export type Section = 'applications' | 'contracts';

export interface Project {
  id: number;
  title: string;
  summary: string;
  categories: string[];
  date: string;
  location: string;
  budget: string;
  status: ProjectStatus | ContractStatus;
  applicants: number;
}

export interface FilterConfig {
  label: string;
  value: ProjectStatus | ContractStatus | 'all';
}

export const APPLICATION_FILTERS: FilterConfig[] = [
  { label: '전체', value: 'all' },
  { label: '모집 중', value: 'recruiting' },
  { label: '마감', value: 'closed' },
];

export const CONTRACT_FILTERS: FilterConfig[] = [
  { label: '전체', value: 'all' },
  { label: '체결된 계약', value: 'ongoing' },
  { label: '정산 대기', value: 'pending' },
  { label: '정산 완료', value: 'settled' },
];