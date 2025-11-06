// src/api/portfolio.ts

import apiClient from './axios';
import type {
  CreatePortfolioRequest,
  CreatePortfolioResponse,
  Portfolio,
  PortfolioListResponse,
} from '@/types/portfolio';

/**
 * 포트폴리오 등록
 * multipart/form-data 형식으로 파일과 함께 전송
 */
export const createPortfolio = async (
  data: CreatePortfolioRequest
): Promise<CreatePortfolioResponse> => {
  const formData = new FormData();

  // 기본 필드 추가
  formData.append('positionId', data.positionId.toString());
  formData.append('title', data.title);
  formData.append('description', data.description);

  // 썸네일 이미지 추가 (필수)
  formData.append('thumbnailImage', data.thumbnailImage);

  // 추가 이미지들 (선택)
  if (data.images && data.images.length > 0) {
    data.images.forEach((image) => {
      formData.append('images', image);
    });
  }

  // 기타 파일들 (선택)
  if (data.files && data.files.length > 0) {
    data.files.forEach((file) => {
      formData.append('files', file);
    });
  }

  const response = await apiClient.post<CreatePortfolioResponse>(
    '/my-portfolio',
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
 * 포트폴리오 목록 조회
 */
export const getPortfolios = async (
  userId?: string
): Promise<PortfolioListResponse> => {
  const url = userId ? `/portfolios?userId=${userId}` : '/portfolios';
  const response = await apiClient.get<PortfolioListResponse>(url);
  return response.data;
};

/**
 * 포트폴리오 상세 조회
 */
export const getPortfolioById = async (
  portfolioId: number
): Promise<Portfolio> => {
  const response = await apiClient.get<Portfolio>(`/portfolios/${portfolioId}`);
  return response.data;
};

/**
 * 포트폴리오 수정
 */
export const updatePortfolio = async (
  portfolioId: number,
  data: Partial<CreatePortfolioRequest>
): Promise<CreatePortfolioResponse> => {
  const formData = new FormData();

  if (data.positionId !== undefined) {
    formData.append('positionId', data.positionId.toString());
  }
  if (data.title) {
    formData.append('title', data.title);
  }
  if (data.description) {
    formData.append('description', data.description);
  }
  if (data.thumbnailImage) {
    formData.append('thumbnailImage', data.thumbnailImage);
  }
  if (data.images && data.images.length > 0) {
    data.images.forEach((image) => {
      formData.append('images', image);
    });
  }
  if (data.files && data.files.length > 0) {
    data.files.forEach((file) => {
      formData.append('files', file);
    });
  }

  const response = await apiClient.put<CreatePortfolioResponse>(
    `/portfolios/${portfolioId}`,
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
 * 포트폴리오 삭제
 */
export const deletePortfolio = async (portfolioId: number): Promise<void> => {
  await apiClient.delete(`/portfolios/${portfolioId}`);
};