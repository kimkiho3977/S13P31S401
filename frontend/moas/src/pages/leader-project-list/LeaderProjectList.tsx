/**
 * LeaderProjectList Page
 *
 * Description:
 * 리더가 자신의 프로젝트 공고를 관리하는 페이지
 * - 전체/모집 중/마감된 공고 필터링
 * - 프로젝트 삭제 기능
 * - 페이지네이션
 */

import { useState } from 'react';

import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { LeaderSidebar } from './components/LeaderSidebar';
import { Pagination } from './components/Pagination';
import { ProjectListCard } from './components/ProjectListCard';

// 더미 데이터
const DUMMY_PROJECTS = [
  {
    id: 1,
    title: '프로젝트명',
    summary: '프로젝트 설명입니다. 프로젝트 설명입니다. 프로젝트 설명입니다.',
    categories: ['사진/영상/미디어', '음악/공연', '디자인'],
    date: '2025.01.01 - 2025.01.07',
    location: '서울특별시 강남구',
    budget: '2,747,664원/인원',
    status: 'recruiting' as const,
    applicants: 5,
  },
  {
    id: 2,
    title: '프로젝트명',
    summary: '프로젝트 설명입니다. 프로젝트 설명입니다.',
    categories: ['음악/공연'],
    date: '2025.01.01 - 2025.01.07',
    location: '서울특별시 강남구',
    budget: '2,747,664원/인원',
    status: 'recruiting' as const,
    applicants: 3,
  },
  {
    id: 3,
    title: '프로젝트명',
    summary: '프로젝트 설명입니다.',
    categories: ['디자인', '사진/영상/미디어'],
    date: '2025.01.01 - 2025.01.07',
    location: '서울특별시 강남구',
    budget: '2,747,664원/인원',
    status: 'closed' as const,
    applicants: 10,
  },
  // 페이지네이션 테스트를 위해 더미 데이터 추가
  ...Array.from({ length: 37 }, (_, i) => ({
    id: i + 4,
    title: `프로젝트명 ${i + 4}`,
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
    status: (i % 3 === 0 ? 'closed' : 'recruiting') as 'recruiting' | 'closed',
    applicants: Math.floor(Math.random() * 20),
  })),
];

type FilterType = 'all' | 'recruiting' | 'closed';

const ITEMS_PER_PAGE = 10;

function LeaderProjectList() {
  // 상태 관리
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [projects, setProjects] = useState(DUMMY_PROJECTS);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<number | null>(null);

  // 필터링된 프로젝트
  const filteredProjects = projects.filter((project) => {
    if (activeFilter === 'all') return true;
    return project.status === activeFilter;
  });

  // 페이지네이션
  const totalPages = Math.ceil(filteredProjects.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedProjects = filteredProjects.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // 페이지 변경 핸들러
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 필터 변경 핸들러
  const handleFilterChange = (filter: FilterType) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  // 프로젝트 삭제 확인 모달 열기
  const handleDeleteClick = (projectId: number) => {
    setProjectToDelete(projectId);
    setDeleteModalOpen(true);
  };

  // 프로젝트 삭제 확인
  const handleDeleteConfirm = () => {
    if (projectToDelete !== null) {
      setProjects(projects.filter((project) => project.id !== projectToDelete));
      setDeleteModalOpen(false);
      setProjectToDelete(null);
    }
  };

  // 프로젝트 삭제 취소
  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setProjectToDelete(null);
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* 좌측 사이드바 */}
      <LeaderSidebar activeFilter={activeFilter} onFilterChange={handleFilterChange} />

      {/* 메인 콘텐츠 */}
      <main className="flex-1 px-16 py-8">
        {/* 프로젝트 카드 리스트 */}
        <div className="space-y-4">
          {paginatedProjects.map((project) => (
            <ProjectListCard key={project.id} project={project} onDelete={handleDeleteClick} />
          ))}
        </div>

        {/* 페이지네이션 */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </main>

      {/* 삭제 확인 모달 */}
      <DeleteConfirmModal
        isOpen={deleteModalOpen}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  );
}

export default LeaderProjectList;
