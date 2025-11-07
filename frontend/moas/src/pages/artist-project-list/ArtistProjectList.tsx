// src/pages/artist-project-list/ArtistProjectList.tsx

import { useState } from 'react';
import { ProjectListCard } from './components/ProjectListCard';
import { ArtistSidebar } from './components/ArtistSidebar';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { Pagination } from './components/Pagination';
import { FilterButton } from './components/FilterButton';
import type { Section, ProjectStatus, ContractStatus } from './types';
import { APPLICATION_FILTERS, CONTRACT_FILTERS } from './types';
import { PageHeader } from '../../components/layout/PageHeader';

// Dummy Data - 지원한 프로젝트
const DUMMY_PROJECTS = [
  {
    id: 1,
    title: '2025 신년 음악 축제 프로젝트',
    summary:
      '새해를 맞이하는 대규모 음악 축제 프로젝트입니다. 다양한 장르의 음악인들과 함께합니다.',
    categories: ['음악/공연', '사진/영상/미디어'],
    date: '2025.01.15 - 2025.01.20',
    location: '서울특별시 강남구',
    budget: '3,000,000원/인원',
    status: 'recruiting' as ProjectStatus,
    applicants: 17,
  },
  {
    id: 2,
    title: '재즈 바 오픈 공연',
    summary: '신규 오픈하는 재즈 바의 첫 공연을 함께 만들어갈 보컬리스트를 찾습니다.',
    categories: ['음악/공연'],
    date: '2025.02.01 - 2025.02.05',
    location: '서울특별시 마포구',
    budget: '2,500,000원/인원',
    status: 'recruiting' as ProjectStatus,
    applicants: 3,
  },
  {
    id: 3,
    title: '브랜드 리뉴얼 디자인 프로젝트',
    summary: '기업 브랜드 아이덴티티 리뉴얼을 위한 그래픽 디자이너를 모집합니다.',
    categories: ['디자인'],
    date: '2025.01.10 - 2025.01.25',
    location: '서울특별시 강남구',
    budget: '4,000,000원/인원',
    status: 'closed' as ProjectStatus,
    applicants: 2,
  },
  ...Array.from({ length: 37 }, (_, i) => ({
    id: i + 4,
    title: `프로젝트 ${i + 4}`,
    summary: '프로젝트 설명입니다. 프로젝트 설명입니다.',
    categories:
      i % 3 === 0
        ? ['사진/영상/미디어', '음악/공연']
        : i % 3 === 1
          ? ['디자인']
          : ['사진/영상/미디어'],
    date: '2025.01.01 - 2025.01.07',
    location: '서울특별시 강남구',
    budget: '2,747,664원/인원',
    status: (i % 3 === 0 ? 'closed' : 'recruiting') as ProjectStatus,
    applicants: Math.floor(Math.random() * 20),
  })),
];

// Dummy Data - 계약
const DUMMY_CONTRACTS = [
  {
    id: 101,
    title: '여름 페스티벌 공연',
    summary: '대규모 여름 페스티벌에서의 공연 계약입니다.',
    categories: ['음악/공연'],
    date: '2025.07.15 - 2025.07.20',
    location: '부산광역시 해운대구',
    budget: '5,000,000원',
    status: 'ongoing' as ContractStatus,
    applicants: 0,
  },
  {
    id: 102,
    title: '기업 홍보 영상 제작',
    summary: '기업 홍보를 위한 영상 제작 계약',
    categories: ['사진/영상/미디어'],
    date: '2025.05.01 - 2025.05.30',
    location: '서울특별시 강남구',
    budget: '8,000,000원',
    status: 'pending' as ContractStatus,
    applicants: 0,
  },
  {
    id: 103,
    title: '패션 브랜드 화보 촬영',
    summary: '2025 봄 시즌 화보 촬영 계약',
    categories: ['사진/영상/미디어'],
    date: '2025.03.10 - 2025.03.15',
    location: '서울특별시 청담동',
    budget: '3,500,000원',
    status: 'settled' as ContractStatus,
    applicants: 0,
  },
  ...Array.from({ length: 15 }, (_, i) => ({
    id: i + 104,
    title: `계약 프로젝트 ${i + 4}`,
    summary: '계약 프로젝트 설명입니다.',
    categories: i % 2 === 0 ? ['음악/공연'] : ['디자인'],
    date: '2025.03.01 - 2025.03.15',
    location: '서울특별시',
    budget: '3,000,000원',
    status: (i % 3 === 0 ? 'ongoing' : i % 3 === 1 ? 'pending' : 'settled') as ContractStatus,
    applicants: 0,
  })),
];

const ITEMS_PER_PAGE = 10;

// Main Component
function ArtistProjectList() {
  const [activeSection, setActiveSection] = useState<Section>('applications');
  const [applicationFilter, setApplicationFilter] = useState<ProjectStatus | 'all'>('all');
  const [contractFilter, setContractFilter] = useState<ContractStatus | 'all'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [projects, setProjects] = useState(DUMMY_PROJECTS);
  const [contracts] = useState(DUMMY_CONTRACTS);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<number | null>(null);

  // 필터링 로직
  const filteredProjects =
    activeSection === 'applications'
      ? projects.filter((project) => {
          if (applicationFilter === 'all') return true;
          return project.status === applicationFilter;
        })
      : contracts.filter((contract) => {
          if (contractFilter === 'all') return true;
          return contract.status === contractFilter;
        });

  // 페이지네이션
  const totalPages = Math.ceil(filteredProjects.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedItems = filteredProjects.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // 페이지 변경 핸들러
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 섹션 변경 핸들러
  const handleSectionChange = (section: Section) => {
    setActiveSection(section);
    setCurrentPage(1);
    if (section === 'applications') {
      setApplicationFilter('all');
    } else {
      setContractFilter('all');
    }
  };

  // 필터 변경 핸들러
  const handleFilterChange = (filter: ProjectStatus | ContractStatus | 'all') => {
    if (activeSection === 'applications') {
      setApplicationFilter(filter as ProjectStatus | 'all');
    } else {
      setContractFilter(filter as ContractStatus | 'all');
    }
    setCurrentPage(1);
  };

  // 프로젝트 삭제
  const handleDeleteClick = (projectId: number) => {
    setProjectToDelete(projectId);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (projectToDelete !== null) {
      setProjects(projects.filter((project) => project.id !== projectToDelete));
      setDeleteModalOpen(false);
      setProjectToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setProjectToDelete(null);
  };

  // 현재 필터
  const currentFilters = activeSection === 'applications' ? APPLICATION_FILTERS : CONTRACT_FILTERS;
  const currentFilter = activeSection === 'applications' ? applicationFilter : contractFilter;

  return (
    <div className="min-h-screen bg-white">
      <header className="w-full py-0 px-0">
        <PageHeader
          title="내 프로젝트"
          description="지원한 프로젝트와 체결된 계약 현황을 확인해보세요."
        />
      </header>

      <div className="flex px-0">
        <ArtistSidebar activeSection={activeSection} onSectionChange={handleSectionChange} />

        <main className="flex-1 py-4 pl-4">
          {/* 필터 버튼 영역 */}
          <div className="mb-4 flex gap-2">
            {currentFilters.map((filter) => (
              <FilterButton
                key={filter.value}
                label={filter.label}
                isActive={currentFilter === filter.value}
                onClick={() => handleFilterChange(filter.value)}
              />
            ))}
          </div>

          {/* 프로젝트/계약 카드 리스트 */}
          <div className="space-y-4">
            {paginatedItems.map((item) => (
              <ProjectListCard
                key={item.id}
                project={item}
                section={activeSection}
                onDelete={handleDeleteClick}
              />
            ))}
          </div>

          {/* 페이지네이션 */}
          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </main>
      </div>

      <DeleteConfirmModal
        isOpen={deleteModalOpen}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  );
}

export default ArtistProjectList;
