// src/api/project.ts

import apiClient from './axios';

export interface DescribeProjectRequest {
  title: string;
  summary: string;
  startAt: string; // ISO 8601 형식 (LocalDateTime)
  endAt: string; // ISO 8601 형식 (LocalDateTime)
  districtCode?: string; // null이면 온라인, 있으면 오프라인
  positions?: Array<{
    positionId: number;
    budget?: number; // null 가능 (협의 가능)
  }>;
  category?: string;
  applyDeadline?: string; // ISO 8601 형식 (LocalDateTime)
}

export interface DescribeProjectResponse {
  description: string;
}

/**
 * AI assistant를 사용하여 프로젝트 설명 자동 생성
 */
export const describeProject = async (
  data: DescribeProjectRequest
): Promise<DescribeProjectResponse> => {
  const response = await apiClient.post<DescribeProjectResponse>(
    '/projects/assistants/describe',
    data
  );
  return response.data;
};

