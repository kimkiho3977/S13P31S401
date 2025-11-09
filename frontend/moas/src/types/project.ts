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
  thumbnailUrl: string | null;
  isOnline: boolean;
  provinceCode: string;
  province: string;
  districtCode: string;
  district: string;
  positions: ProjectPosition[];
  totalBudget: number;
  viewCount: number;
  startAt: number;        // Unix timestamp
  endAt: number;          // Unix timestamp
  createdAt: number;
  updatedAt: number;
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

// 지원자 정보
export interface ApplicantInfo {
  userId: number;
  nickname: string;
  profileImageUrl: string;
  averageRating: number;
  reviewCount: number;
}

// 포지션 정보
export interface PositionInfo {
  projectPositionId: number;
  positionName: string;
  positionStatus: 'RECRUITING' | 'CLOSED';
  headcount: number;
}

// 지원서 정보
export interface ApplicationItem {
  applicationId: number;
  applicationStatus: 'PENDING' | 'OFFERED' | 'REJECTED' | 'COMPLETED';
  createdAt: number[];
  applicant: ApplicantInfo;
  position: PositionInfo;
  contract?: {
    contractId: number;
    contractStatus: 'PENDING' | 'ACCEPTED' | 'ARTIST_SIGNED' | 'PAYMENT_PENDING' | 'CANCELED' | 'REJECTED' | 'COMPLETED' | 'SETTLED';
  };
}

// 지원서 목록 응답
export interface ApplicationsResponse {
  applications: ApplicationItem[];
}
