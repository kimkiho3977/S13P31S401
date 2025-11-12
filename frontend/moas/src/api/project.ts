// src/api/project.ts

import apiClient from './axios';
import type {
  CreateProjectRequest,
  CreateProjectResponse,
  ProjectListResponse,
  ApplicationsResponse,
  ProjectDetailResponse, // 추가
} from '@/types/project';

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

/**
 * 프로젝트 등록
 * multipart/form-data 형식으로 파일과 함께 전송
 */
export const createProject = async (
  data: CreateProjectRequest
): Promise<CreateProjectResponse> => {
  const formData = new FormData();

  // 날짜를 ISO 형식으로 변환
  const formatDateTime = (date: string) => {
    return new Date(date).toISOString();
  };

  // JSON 데이터 준비
  const projectData = {
    districtCode: data.districtCode,
    title: data.title,
    summary: data.summary,
    description: data.description,
    startAt: formatDateTime(data.startDate),
    endAt: formatDateTime(data.endDate),
    applyDeadline: formatDateTime(data.deadline),
    positions: data.positions.map(pos => ({
      positionId: pos.positionId,
      budget: parseInt(pos.budget.replace(/,/g, ''), 10),
    })),
  };

  formData.append('data', JSON.stringify(projectData));
  formData.append('thumbnail', data.thumbnail);

  const response = await apiClient.post<CreateProjectResponse>(
    '/projects',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return response.data;
};

/**
 * 프로젝트 목록 조회
 */
export const getProjects = async (
  params: {
    q?: string;
    categoryIds?: string;
    positionIds?: string;
    provinceCode?: string;
    districtCodes?: string;
    page?: number;
    size?: number;
    sort?: string;
  } = {}
): Promise<ProjectListResponse> => {
  const response = await apiClient.get<ProjectListResponse>('/projects', {
    params: {
      q: params.q || '',
      categoryIds: params.categoryIds || '',
      positionIds: params.positionIds || '',
      provinceCode: params.provinceCode || '',
      districtCodes: params.districtCodes || '',
      page: params.page || 1,
      size: params.size || 20,
      sort: params.sort || 'created',
    },
  });

  return response.data;
};

/**
 * 지원 가능한 프로젝트 목록 조회 (필터 없이)
 */
export const getAvailableProjects = async (): Promise<ProjectListResponse> => {
  return getProjects({
    page: 1,
    size: 54,
    sort: 'created',
  });
};

/**
 * 내가 등록한 프로젝트 목록 조회
 */
export const getMyProjects = async (
  params?: {
    page?: number;
    size?: number;
    status?: 'recruiting' | 'closed'; // 모집 중 / 마감
  }
): Promise<ProjectListResponse> => {
  const response = await apiClient.get<ProjectListResponse>('/projects/me', {
    params,
  });
  return response.data;
};

/**
 * 프로젝트 상세 조회 (NEW API)
 * projectPositionId를 포함한 상세 정보 조회
 */
export const getProjectById = async (
  projectId: number
): Promise<ProjectDetailResponse> => {
  const response = await apiClient.get<ProjectDetailResponse>(`/projects/${projectId}`);
  return response.data;
};

/**
 * 프로젝트 수정
 */
export const updateProject = async (
  projectId: number,
  data: Partial<CreateProjectRequest>
): Promise<CreateProjectResponse> => {
  const formData = new FormData();

  const formatDateTime = (date: string) => {
    return new Date(date).toISOString();
  };

  const projectData: Record<string, any> = {};

  if (data.districtCode) projectData.districtCode = data.districtCode;
  if (data.title) projectData.title = data.title;
  if (data.summary) projectData.summary = data.summary;
  if (data.description) projectData.description = data.description;
  if (data.startDate) projectData.startAt = formatDateTime(data.startDate);
  if (data.endDate) projectData.endAt = formatDateTime(data.endDate);
  if (data.deadline) projectData.applyDeadline = formatDateTime(data.deadline);

  if (data.positions) {
    projectData.positions = data.positions.map(pos => ({
      positionId: pos.positionId,
      budget: typeof pos.budget === 'string'
        ? parseInt(pos.budget.replace(/,/g, ''), 10)
        : pos.budget,
    }));
  }

  formData.append('data', JSON.stringify(projectData));

  if (data.thumbnail) {
    formData.append('thumbnail', data.thumbnail);
  }

  const response = await apiClient.put<CreateProjectResponse>(
    `/projects/${projectId}`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return response.data;
};

/**
 * 프로젝트 삭제
 */
export const deleteProject = async (projectId: number): Promise<void> => {
  await apiClient.delete(`/projects/${projectId}`);
};

/**
 * 프로젝트 지원서 목록 조회
 */
export const getProjectApplications = async (
  projectId: number
): Promise<ApplicationsResponse> => {
  const response = await apiClient.get<ApplicationsResponse>(
    `/projects/${projectId}/applications`
  );
  return response.data;
};