// src/api/contract.ts

import apiClient from './axios';
import type {
  Contract,
  ProjectApplicationsResponse,
  OfferContractRequest,
  OfferContractResponse,
} from '@/types/contract';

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

/**
 * 지원자 선발을 위한 계약서 작성
 * @param applicationId - 지원서 ID
 * @param contractData - 계약 내용 (제목, 설명, 기간, 금액)
 * @returns 생성된 계약 정보
 */
export const offerContract = async (
  applicationId: number,
  contractData: OfferContractRequest,
): Promise<OfferContractResponse> => {
  const response = await apiClient.post<OfferContractResponse>(
    `/applications/${applicationId}/offer-contract`,
    contractData,
  );
  return response.data;
};
