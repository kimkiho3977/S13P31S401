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

// 내 지원 현황 조회용 타입
export type ApplicationStatus = 'PENDING' | 'OFFERED' | 'REJECTED';

export interface MyApplicationItem {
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

export interface MyApplicationsResponse {
  applications: MyApplicationItem[];
  pageInfo: {
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

// 계약 수락 응답 타입
export interface AcceptContractResponse {
  contractId: number;
  status: string;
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

// 내 지원 현황 조회
export const getMyApplications = async (params: {
  status?: ApplicationStatus | 'all';
  page?: number;
  size?: number;
}): Promise<MyApplicationsResponse> => {
  const queryParams: any = {
    page: params.page || 0,
    size: params.size || 10,
  };

  if (params.status && params.status !== 'all') {
    queryParams.status = params.status;
  }

  const response = await apiClient.get<MyApplicationsResponse>(
    '/applications/me',
    { params: queryParams }
  );
  return response.data;
};

// 지원 취소
export const cancelApplication = async (applicationId: number): Promise<void> => {
  await apiClient.delete(`/applications/${applicationId}`);
};

// 계약 수락 (아티스트 서명)
export const acceptContract = async (contractId: number): Promise<AcceptContractResponse> => {
  const response = await apiClient.post<AcceptContractResponse>(
    `/contracts/${contractId}/accept`
  );
  return response.data;
};