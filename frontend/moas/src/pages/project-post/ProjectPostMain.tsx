import { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SearchSection } from './components/SearchSection';
import { FilterButtons } from './components/FilterButtons';
import { ResultHeader } from './components/ResultHeader';
import { ProjectList } from './components/ProjectList';

// 더미 데이터 (추후 API로 대체)
// thumbnail과 authorProfileImg를 빈 문자열로 두면 ProjectCard에서 fallback 이미지 사용
const DUMMY_PROJECTS = [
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
  },
  {
    id: 5,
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
  },
  {
    id: 6,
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
  },
  {
    id: 7,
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
  },
  {
    id: 8,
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
  },
];

export type SortOption = 'latest' | 'popular' | 'deadline' | 'postDate' | 'startDate' | 'reward';

function ProjectPostMain() {
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [projects, setProjects] = useState(DUMMY_PROJECTS);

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

  // const handleSortChange = (sort: SortOption) => {
  //   setSortBy(sort);
  //   const sorted = [...projects].sort((a, b) => {
  //     if (sort === 'popular') return b.price - a.price;
  //     if (sort === 'deadline') return a.endDate.localeCompare(b.endDate);
  //     return b.id - a.id;
  //   });
  //   setProjects(sorted);
  // };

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
      <ResultHeader totalCount={projects.length} sortBy={sortBy} />
      <ProjectList projects={projects} onBookmark={handleBookmark} />
    </div>
  );
}

export default ProjectPostMain;
