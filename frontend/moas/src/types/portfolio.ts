// src/types/portfolio.ts

/**
 * 포트폴리오 생성 요청 (FormData 형식)
 */
export interface CreatePortfolioRequest {
  positionId: number;
  title: string;
  description: string;
  thumbnailImage: File;
  images?: File[];
  files?: File[];
}

/**
 * 포트폴리오 생성 응답
 */
export interface CreatePortfolioResponse {
  portfolioId: number;
  title: string;
  thumbnailImageUrl: string;
  imageCount: number;
  fileCount: number;
  createdAt: string;
}

/**
 * 포트폴리오 상세 정보
 */
export interface Portfolio {
  portfolioId: number;
  positionId: number;
  title: string;
  description: string;
  thumbnailImageUrl: string;
  imageUrls: string[];
  fileUrls: string[];
  createdAt: string;
  updatedAt: string;
}

/**
 * 포트폴리오 목록 조회 응답
 */
export interface PortfolioListResponse {
  portfolios: Portfolio[];
  totalCount: number;
}