// src/api/apply.ts

import apiClient from './axios';

export interface ApplicationRequest {
  projectPositionId: number;
  portfolioId: number;
  message: string;
}

export interface ApplicationResponse {
  applicationId: number;
  status: string;
  createdAt: string;
}

// 프로젝트 지원
export const applyToProject = async (
  projectId: number,
  data: ApplicationRequest
): Promise<ApplicationResponse> => {
  const response = await apiClient.post<ApplicationResponse>(
    `/projects/${projectId}/applications`,
    data
  );
  return response.data;
};