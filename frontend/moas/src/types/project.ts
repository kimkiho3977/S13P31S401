export interface Project {
  id: number;
  title: string;
  mainCategoryId: number;
  subCategoryIds: number[];
  price: number;
  startDate: string;
  endDate: string;
  isOnline: boolean;
  region: string;
  authorProfileImg: string;
  authorName: string;
  isBookmarked: boolean;
  thumbnail?: string;
}

export interface ProjectListResponse {
  page: number;
  size: number;
  total: number;
  items: ProjectItem[];
}

export interface ProjectItem {
  id: number;
  title: string;
  summary: string;
  thumbnailUrl: string;
  isOnline: boolean;
  provinceCode: string;
  province: string;
  districtCode: string;
  district: string;
  startAt: string;   // ISO 날짜 문자열
  endAt: string;     
  positions: ProjectPosition[];
  totalBudget: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  bookmarked: boolean;
}

export interface ProjectPosition {
  categoryName: string;
  positionName: string;
  budget: number;
}

// 프로젝트 등록 요청 타입
export interface CreateProjectRequest {
  districtCode: string;
  title: string;
  summary: string;
  description: string;
  startDate: string;
  endDate: string;
  deadline: string;
  positions: Array<{
    positionId: number;
    budget: string;
  }>;
  thumbnail: File;
}

// 프로젝트 등록 응답 타입
export interface CreateProjectResponse {
  projectId: number;
  message: string;
}
