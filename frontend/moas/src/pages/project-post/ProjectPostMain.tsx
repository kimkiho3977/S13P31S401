import { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SearchSection } from './components/SearchSection';
import { FilterButtons } from './components/FilterButtons';
import { ResultHeader } from './components/ResultHeader';
import { ProjectList } from './components/ProjectList';

// 더미 데이터
const DUMMY_PROJECTS = [
  {
    id: 1,
    title: '함께 만드는 여행 계획 앱',
    description: '친구들과 함께 여행 일정을 계획하고 공유할 수 있는 모바일 앱을 개발합니다.',
    category: '앱개발',
    tags: ['React Native', 'Firebase', 'UI/UX'],
    deadline: '2025.12.31',
    currentMembers: 3,
    maxMembers: 5,
    likes: 24,
    isLiked: false,
  },
  {
    id: 2,
    title: 'AI 기반 학습 도우미 서비스',
    description: 'GPT를 활용한 맞춤형 학습 플랫폼을 제작합니다.',
    category: '웹개발',
    tags: ['AI', 'Python', 'Next.js'],
    deadline: '2025.11.30',
    currentMembers: 2,
    maxMembers: 4,
    likes: 45,
    isLiked: true,
  },
  {
    id: 3,
    title: '친환경 캠페인 브랜딩',
    description: '지속가능한 환경을 위한 브랜드 아이덴티티를 디자인합니다.',
    category: '디자인',
    tags: ['브랜딩', 'Figma', '일러스트'],
    deadline: '2025.12.15',
    currentMembers: 1,
    maxMembers: 3,
    likes: 18,
    isLiked: false,
  },
  {
    id: 4,
    title: '스타트업 피칭 데크 제작',
    description: '투자 유치를 위한 임팩트 있는 피칭 자료를 만듭니다.',
    category: '기획',
    tags: ['PPT', '스토리텔링', '데이터분석'],
    deadline: '2025.11.20',
    currentMembers: 2,
    maxMembers: 3,
    likes: 31,
    isLiked: false,
  },
  {
    id: 5,
    title: '인디 게임 개발 프로젝트',
    description: '2D 로그라이크 장르의 인디 게임을 제작합니다.',
    category: '게임개발',
    tags: ['Unity', 'C#', '픽셀아트'],
    deadline: '2026.03.31',
    currentMembers: 4,
    maxMembers: 6,
    likes: 67,
    isLiked: true,
  },
  {
    id: 6,
    title: '소셜 미디어 마케팅 캠페인',
    description: '신규 브랜드의 SNS 마케팅 전략을 기획하고 실행합니다.',
    category: '마케팅',
    tags: ['Instagram', '콘텐츠기획', '광고'],
    deadline: '2025.12.10',
    currentMembers: 2,
    maxMembers: 4,
    likes: 29,
    isLiked: false,
  },
  {
    id: 7,
    title: '유튜브 채널 론칭 프로젝트',
    description: '교육 콘텐츠 유튜브 채널을 기획부터 촬영까지 함께합니다.',
    category: '영상제작',
    tags: ['프리미어', '촬영', '편집'],
    deadline: '2025.11.25',
    currentMembers: 3,
    maxMembers: 5,
    likes: 52,
    isLiked: false,
  },
  {
    id: 8,
    title: '전자상거래 데이터 분석',
    description: '쇼핑몰 판매 데이터를 분석하고 인사이트를 도출합니다.',
    category: '데이터분석',
    tags: ['Python', 'SQL', 'Tableau'],
    deadline: '2025.12.05',
    currentMembers: 1,
    maxMembers: 3,
    likes: 38,
    isLiked: true,
  },
];

type SortOption = 'latest' | 'popular' | 'deadline';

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
    console.log('검색:', { selectedKeywords, searchQuery });
  };

  const handleReset = () => {
    setSelectedKeywords([]);
    setSearchQuery('');
    setProjects(DUMMY_PROJECTS);
  };

  const handleSortChange = (sort: SortOption) => {
    setSortBy(sort);
    const sorted = [...projects].sort((a, b) => {
      if (sort === 'popular') return b.likes - a.likes;
      if (sort === 'deadline') return a.deadline.localeCompare(b.deadline);
      return b.id - a.id;
    });
    setProjects(sorted);
  };

  const handleLike = (id: number) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 }
          : p,
      ),
    );
  };

  return (
    <div className="min-h-screen">
      <PageHeader />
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
      <ResultHeader totalCount={projects.length} sortBy={sortBy} onSortChange={handleSortChange} />
      <ProjectList projects={projects} onLike={handleLike} />
    </div>
  );
}

export default ProjectPostMain;
