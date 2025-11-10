/**
 * LeaderProjectList Page
 *
 * Description:
 * 리더가 자신의 프로젝트 공고를 관리하는 페이지
 * - 전체/모집 중/마감된 공고 필터링
 * - 프로젝트 삭제 기능
 * - 페이지네이션
 */

import { useState, useEffect } from 'react';

import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { LeaderSidebar } from './components/LeaderSidebar';
import { Pagination } from './components/Pagination';
import { ProjectListCard } from './components/ProjectListCard';
import { getMyProjects, deleteProject } from '@/api/project';
import type { ProjectItem } from '@/types/project';

type FilterType = 'all' | 'recruiting' | 'closed';

const ITEMS_PER_PAGE = 10;

function LeaderProjectList() {
  // 상태 관리
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<number | null>(null);

  // 내가 등록한 프로젝트 목록 불러오기
  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      try {
        const response = await getMyProjects({
          page: currentPage, // 백엔드가 1-based 페이지네이션을 사용
          size: ITEMS_PER_PAGE,
        });
        console.log('✅ API 응답:', response);
        setProjects(response.items || []);
        setTotalCount(response.total || 0);
      } catch (error: any) {
        console.error('❌ 내 프로젝트 목록 조회 실패:', error);
        console.error('❌ 에러 응답 데이터:', error.response?.data);
        console.error('❌ 에러 상태 코드:', error.response?.status);
        console.error('❌ 에러 메시지:', error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [currentPage]);

  // 필터링된 프로젝트 (클라이언트 사이드 필터링)
  const filteredProjects = projects.filter((project) => {
    const now = Math.floor(Date.now() / 1000); // 현재 시간을 Unix timestamp로 변환
    const isRecruiting = Number(project.endAt) > now;

    if (activeFilter === 'all') return true;
    if (activeFilter === 'recruiting') return isRecruiting;
    if (activeFilter === 'closed') return !isRecruiting;
    return true;
  });

  // 페이지네이션
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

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
  const handleDeleteConfirm = async () => {
    if (projectToDelete !== null) {
      try {
        await deleteProject(projectToDelete);
        // 목록 새로고침
        const response = await getMyProjects({
          page: currentPage, // 백엔드가 1-based 페이지네이션을 사용
          size: ITEMS_PER_PAGE,
        });
        setProjects(response.items || []);
        setTotalCount(response.total || 0);
      } catch (error) {
        console.error('프로젝트 삭제 실패:', error);
        alert('프로젝트 삭제에 실패했습니다.');
      } finally {
        setDeleteModalOpen(false);
        setProjectToDelete(null);
      }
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
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <p className="text-lg text-moas-gray-6">프로젝트를 불러오는 중...</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <p className="text-lg text-moas-gray-6">등록된 프로젝트가 없습니다.</p>
          </div>
        ) : (
          <>
            {/* 프로젝트 카드 리스트 */}
            <div className="space-y-4">
              {filteredProjects.map((project) => (
                <ProjectListCard key={project.id} project={project} onDelete={handleDeleteClick} />
              ))}
            </div>

            {/* 페이지네이션 */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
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
