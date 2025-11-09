// src/api/project.ts

import apiClient from './axios';
import type {
  CreateProjectRequest,
  CreateProjectResponse,
  ProjectListResponse,
  ProjectItem,
  ApplicationsResponse,
} from '@/types/project';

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
      budget: parseInt(pos.budget.replace(/,/g, ''), 10), // 콤마 제거 후 숫자로 변환
    })),
  };

  // JSON을 문자열로 변환하여 'data' 파트에 추가
  formData.append('data', JSON.stringify(projectData));

  // 썸네일 이미지를 'thumbnail' 파트에 추가
  formData.append('thumbnail', data.thumbnail);

  console.log('프로젝트 등록 요청 데이터:', projectData);
  console.log('FormData 내용:', {
    data: JSON.stringify(projectData),
    thumbnail: data.thumbnail.name,
  });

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
  params?: {
    q?: string;
    categoryIds?: string;
    positionIds?: string;
    provinceCode?: string;
    districtCode?: string;
    sort?: 'latest' | 'views';
    page?: number;
    size?: number;
  }
): Promise<ProjectListResponse> => {
  const response = await apiClient.get<ProjectListResponse>('/projects', {
    params,
  });
  return response.data;
};

/**
 * 내가 등록한 프로젝트 목록 조회
 */
export const getMyProjects = async (
  params?: {
    page?: number;
    size?: number;
  }
): Promise<ProjectListResponse> => {
  const response = await apiClient.get<ProjectListResponse>('/projects/me', {
    params,
  });
  return response.data;
};

/**
 * 프로젝트 상세 조회
 */
export const getProjectById = async (
  projectId: number
): Promise<ProjectItem> => {
  const response = await apiClient.get<ProjectItem>(`/projects/${projectId}`);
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

  // 날짜를 ISO 형식으로 변환
  const formatDateTime = (date: string) => {
    return new Date(date).toISOString();
  };

  // JSON 데이터 준비 (변경된 필드만 포함)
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

  // JSON을 문자열로 변환하여 'data' 파트에 추가
  formData.append('data', JSON.stringify(projectData));

  // 썸네일 이미지가 있으면 'thumbnail' 파트에 추가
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
