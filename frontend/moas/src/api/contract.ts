// src/api/contract.ts

import apiClient from './axios';
import type { Contract, ProjectApplicationsResponse } from '@/types/contract';

/**
 * 계약서 상세 조회
 */
export const getContractById = async (contractId: number): Promise<Contract> => {
  const response = await apiClient.get<Contract>(`/contracts/${contractId}`);
  return response.data;
};

/**
 * 프로젝트별 지원 목록 조회 (리더) - 계약 정보 포함
 */
export const getProjectApplications = async (
  projectId: number,
  status?: string,
): Promise<ProjectApplicationsResponse> => {
  const params = status ? { status } : {};
  const response = await apiClient.get<ProjectApplicationsResponse>(
    `/projects/${projectId}/applications`,
    { params },
  );
  return response.data;
};
