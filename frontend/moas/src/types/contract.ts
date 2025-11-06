/**
 * Contract Types
 *
 */

export interface Contract {
  contractId: number;
  title: string;
  description: string;
  startAt: string; // ISO 8601 format
  endAt: string; // ISO 8601 format
  totalAmount: number;
  status: ContractStatus;
  createdAt: string; // ISO 8601 format
  project: {
    projectId: number;
    title: string;
  };
  leader: {
    userId: number;
    nickname: string;
  };
  artist: {
    userId: number;
    nickname: string;
  };
  nftInfo?: {
    tokenId: string;
    mintTxHash: string;
    explorerUrl: string;
  };
}

export type ContractStatus =
  | 'PENDING'     // 제안됨
  | 'ACCEPTED'    // 수락됨 (진행중)
  | 'REJECTED'    // 거절됨
  | 'COMPLETED'   // 완료됨
  | 'SETTLED';    // 정산 완료

export interface CategoryConfig {
  name: string;
  color: string;
  icon: string;
}

export const CATEGORY_CONFIG: Record<string, CategoryConfig> = {
  '음악/공연': {
    name: '음악/공연',
    color: '#FF7473',
    icon: '🎵',
  },
  '디자인': {
    name: '디자인',
    color: '#FFC952',
    icon: '🎨',
  },
  '사진/영상/미디어': {
    name: '사진/영상/미디어',
    color: '#47B8E0',
    icon: '🎬',
  },
  '문학': {
    name: '문학',
    color: '#7444E3',
    icon: '📚',
  },
  '게임/소프트웨어': {
    name: '게임/소프트웨어',
    color: '#258E93',
    icon: '🎮',
  },
};

export function getStatusBadgeStyle(status: ContractStatus) {
  switch (status) {
    case 'PENDING':
      return {
        label: '제안됨',
        bgColor: '#E5F8FF',
        textColor: '#47B8E0',
      };
    case 'ACCEPTED':
      return {
        label: '진행중',
        bgColor: '#E4FFFA',
        textColor: '#258E93',
      };
    case 'REJECTED':
      return {
        label: '거절됨',
        bgColor: '#FFEFEF',
        textColor: '#E91A27',
      };
    case 'COMPLETED':
      return {
        label: '완료',
        bgColor: '#F8F8FF',
        textColor: '#7444E3',
      };
    case 'SETTLED':
      return {
        label: '정산 완료',
        bgColor: '#FFF9E5',
        textColor: '#FFC952',
      };
  }
}
