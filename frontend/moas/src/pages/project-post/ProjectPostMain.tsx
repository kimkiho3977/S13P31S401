// src/pages/project-post/ProjectPostMain.tsx
import { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SearchSection } from './components/SearchSection';
import { FilterButtons } from './components/FilterButtons';
import { ResultHeader } from './components/ResultHeader';
import { ProjectList } from './components';
import { AvailableProjectsSection } from './components/AvailableProjectsSection';
import type { Project } from '@/types/project';

// 더미 데이터 - Project 타입에 맞게 수정
const DUMMY_PROJECTS: Project[] = [
  {
    id: 1,
    title: '함께 만드는 여행 계획 앱',
    mainCategoryId: 1,
    subCategoryIds: [1, 2, 3],
    price: 500000,
    startDate: '2025.11.15',
    endDate: '2025.12.31',
    isOnline: true,
    region: '서울',
    authorProfileImg: '',
    authorName: '김개발',
    isBookmarked: false,
    thumbnail: '',
    // ProjectItem 필드 추가
    summary: '함께 만드는 여행 계획 앱 프로젝트입니다.',
    thumbnailUrl: '',
    provinceCode: '1100000000',
    province: '서울특별시',
    districtCode: '1111000000',
    district: '서울특별시 종로구',
    startAt: '2025.11.15',
    endAt: '2025.12.31',
    positions: [
      {
        projectPositionId: 1, // ⭐ 추가
        positionId: 2, // 뮤지션
        categoryId: 1, // ⭐ 추가: 음악/공연
        categoryName: '음악/공연',
        positionName: '뮤지션',
        budget: 500000,
      },
    ],
    totalBudget: 500000,
    viewCount: 0,
    createdAt: Date.now() / 1000,
    updatedAt: Date.now() / 1000,
    bookmarked: false,
    categoryName: '음악/공연',
    positionName: '뮤지션',
  },
  {
    id: 2,
    title: 'AI 기반 학습 도우미 서비스',
    mainCategoryId: 2,
    subCategoryIds: [4, 5, 6],
    price: 800000,
    startDate: '2025.11.01',
    endDate: '2025.11.30',
    isOnline: true,
    region: '서울',
    authorProfileImg: '',
    authorName: '이웹',
    isBookmarked: true,
    thumbnail: '',
    summary: 'AI 기반 학습 도우미 서비스 개발 프로젝트입니다.',
    thumbnailUrl: '',
    provinceCode: '1100000000',
    province: '서울특별시',
    districtCode: '1111000000',
    district: '서울특별시 종로구',
    startAt: '2025.11.01',
    endAt: '2025.11.30',
    positions: [
      {
        projectPositionId: 2, // ⭐ 추가
        positionId: 7, // 크리에이터
        categoryId: 2, // ⭐ 추가: 사진/영상/미디어
        categoryName: '사진/영상/미디어',
        positionName: '크리에이터',
        budget: 800000,
      },
    ],
    totalBudget: 800000,
    viewCount: 0,
    createdAt: Date.now() / 1000,
    updatedAt: Date.now() / 1000,
    bookmarked: true,
    categoryName: '사진/영상/미디어',
    positionName: '크리에이터',
  },
  {
    id: 3,
    title: '친환경 캠페인 브랜딩',
    mainCategoryId: 3,
    subCategoryIds: [7, 8, 9],
    price: 600000,
    startDate: '2025.11.20',
    endDate: '2025.12.15',
    isOnline: false,
    region: '부산',
    authorProfileImg: '',
    authorName: '박디자인',
    isBookmarked: false,
    thumbnail: '',
    summary: '친환경 캠페인 브랜딩 프로젝트입니다.',
    thumbnailUrl: '',
    provinceCode: '2600000000',
    province: '부산광역시',
    districtCode: '2611000000',
    district: '부산광역시 중구',
    startAt: '2025.11.20',
    endAt: '2025.12.15',
    positions: [
      {
        projectPositionId: 3, // ⭐ 추가
        positionId: 13, // 그래픽 디자이너
        categoryId: 3, // ⭐ 추가: 디자인
        categoryName: '디자인',
        positionName: '그래픽 디자이너',
        budget: 600000,
      },
    ],
    totalBudget: 600000,
    viewCount: 0,
    createdAt: Date.now() / 1000,
    updatedAt: Date.now() / 1000,
    bookmarked: false,
    categoryName: '디자인',
    positionName: '그래픽 디자이너',
  },
  {
    id: 4,
    title: '스타트업 피칭 데크 제작',
    mainCategoryId: 4,
    subCategoryIds: [10, 11, 12],
    price: 400000,
    startDate: '2025.11.10',
    endDate: '2025.11.20',
    isOnline: true,
    region: '서울',
    authorProfileImg: '',
    authorName: '최기획',
    isBookmarked: false,
    thumbnail: '',
    summary: '스타트업 피칭 데크 제작 프로젝트입니다.',
    thumbnailUrl: '',
    provinceCode: '1100000000',
    province: '서울특별시',
    districtCode: '1111000000',
    district: '서울특별시 종로구',
    startAt: '2025.11.10',
    endAt: '2025.11.20',
    positions: [
      {
        projectPositionId: 4, // ⭐ 추가
        positionId: 10, // 디자이너
        categoryId: 3, // ⭐ 추가: 디자인
        categoryName: '디자인',
        positionName: '디자이너',
        budget: 400000,
      },
    ],
    totalBudget: 400000,
    viewCount: 0,
    createdAt: Date.now() / 1000,
    updatedAt: Date.now() / 1000,
    bookmarked: false,
    categoryName: '디자인',
    positionName: '디자이너',
  },
];

export type SortOption = 'latest' | 'popular' | 'deadline' | 'postDate' | 'startDate' | 'reward';

function ProjectPostMain() {
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy] = useState<SortOption>('latest');
  const [projects, setProjects] = useState<Project[]>(DUMMY_PROJECTS);

  const handleKeywordToggle = (keyword: string) => {
    setSelectedKeywords((prev) =>
      prev.includes(keyword) ? prev.filter((k) => k !== keyword) : [...prev, keyword],
    );
  };

  const handleSearch = () => {
    // TODO: API 호출로 검색 결과 가져오기
    console.log('검색:', { selectedKeywords, searchQuery });
  };

  const handleReset = () => {
    setSelectedKeywords([]);
    setSearchQuery('');
    setProjects(DUMMY_PROJECTS);
  };

  const handleBookmark = (id: number) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isBookmarked: !p.isBookmarked } : p)),
    );
  };

  return (
    <div className="min-h-screen">
      <PageHeader
        title="프로젝트 찾기"
        description="관심 있는 프로젝트를 살펴보고 지원까지 이어가 보세요"
      />
      <div className="mt-6"></div>
      <SearchSection
        selectedKeywords={selectedKeywords}
        onKeywordToggle={handleKeywordToggle}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <div className="mt-4">
        <FilterButtons onSearch={handleSearch} onReset={handleReset} />
      </div>

      {/* 지원 가능한 프로젝트 섹션 */}
      <div className="mt-4">
        <AvailableProjectsSection onBookmark={handleBookmark} />
      </div>

      {/* 검색 결과 섹션 */}
      <div className="mb-60">
        <ResultHeader totalCount={projects.length} sortBy={sortBy} />
        <ProjectList projects={projects} onBookmark={handleBookmark} />
      </div>
    </div>
  );
}

export default ProjectPostMain;
