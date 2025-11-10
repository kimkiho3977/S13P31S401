// src/pages/artist-project-list/types.ts

export type ApplicationStatus = 'PENDING' | 'OFFERED' | 'REJECTED' | 'all';
export type ContractStatus = 'ongoing' | 'pending' | 'settled';
export type Section = 'applications' | 'contracts';

// ⭐ API 응답 데이터 구조
export interface ApplicationProject {
  applicationId: number;
  status: ApplicationStatus;
  appliedAt: string;
  projectPositionId: number;
  positionName: string;
  project: {
    projectId: number;
    title: string;
    thumbnailUrl: string | null;
    leaderId: number;
    leaderNickname: string;
    leaderProfileUrl: string | null;
  };
  contract: any | null;
}

export interface Project {
  id: number;
  title: string;
  summary: string;
  categories: string[];
  date: string;
  location: string;
  budget: string;
  status: ApplicationStatus | ContractStatus;
  applicants: number;
}

export interface FilterConfig {
  label: string;
  value: ApplicationStatus | ContractStatus;
}

// ⭐ 지원 현황 필터 (4개로 변경)
export const APPLICATION_FILTERS: FilterConfig[] = [
  { label: '전체', value: 'all' },
  { label: '대기중', value: 'PENDING' },
  { label: '계약제안', value: 'OFFERED' },
  { label: '거절됨', value: 'REJECTED' },
];

export const CONTRACT_FILTERS: FilterConfig[] = [
  { label: '전체', value: 'all' },
  { label: '체결된 계약', value: 'ongoing' },
  { label: '정산 대기', value: 'pending' },
  { label: '정산 완료', value: 'settled' },
];