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
import { useNavigate } from 'react-router-dom';

import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { LeaderSidebar } from './components/LeaderSidebar';
import { Pagination } from './components/Pagination';
import { ProjectListCard } from './components/ProjectListCard';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { getMyProjects, deleteProject, closeProject } from '@/api/project';
import type { ProjectItem } from '@/types/project';

type FilterType = 'all' | 'recruiting' | 'closed';

const ITEMS_PER_PAGE = 10;

function LeaderProjectList() {
  const navigate = useNavigate();

  // 상태 관리
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<number | null>(null);
  const [showNotImplementedModal, setShowNotImplementedModal] = useState(false);
  const [closeConfirmModalOpen, setCloseConfirmModalOpen] = useState(false);
  const [projectToClose, setProjectToClose] = useState<number | null>(null);
  const [closeSuccessModalOpen, setCloseSuccessModalOpen] = useState(false);
  const [closeErrorMessage, setCloseErrorMessage] = useState('');

  // 내가 등록한 프로젝트 목록 불러오기
  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      try {
        // activeFilter에 따라 status 파라미터 설정
        const status = activeFilter === 'all' ? undefined : activeFilter;

        const response = await getMyProjects({
          page: currentPage, // 백엔드가 1-based 페이지네이션을 사용
          size: ITEMS_PER_PAGE,
          status, // recruiting, closed, 또는 undefined (전체)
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
  }, [currentPage, activeFilter]);

  // 서버에서 이미 필터링된 프로젝트 사용
  const filteredProjects = projects;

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
      } catch (error: any) {
        console.error('프로젝트 삭제 실패:', error);

        // 에러 메시지 처리
        let errorMessage = '프로젝트 삭제에 실패했습니다.';

        if (error.response) {
          const { status } = error.response;

          switch (status) {
            case 403:
              errorMessage = '프로젝트 리더만 삭제할 수 있습니다.';
              break;
            case 404:
              errorMessage = '프로젝트를 찾을 수 없습니다.';
              break;
            case 409:
              errorMessage = '현재 상태에서는 삭제할 수 없습니다.\n(모집 중이거나 지원자가 있는 경우)';
              break;
            case 500:
              errorMessage = '서버 오류가 발생했습니다.\n잠시 후 다시 시도해주세요.';
              break;
            default:
              errorMessage = error.response.data?.message || errorMessage;
          }
        }

        alert(errorMessage);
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

  // 공고 마감하기 핸들러 - 확인 모달 열기
  const handleCloseProject = (projectId: number) => {
    setProjectToClose(projectId);
    setCloseConfirmModalOpen(true);
  };

  // 공고 마감 확인
  const handleCloseConfirm = async () => {
    if (projectToClose !== null) {
      try {
        await closeProject(projectToClose);

        // 목록 새로고침
        const status = activeFilter === 'all' ? undefined : activeFilter;
        const response = await getMyProjects({
          page: currentPage,
          size: ITEMS_PER_PAGE,
          status,
        });
        setProjects(response.items || []);
        setTotalCount(response.total || 0);

        // 성공 모달 표시
        setCloseSuccessModalOpen(true);
      } catch (error: any) {
        console.error('프로젝트 마감 실패:', error);

        // 에러 메시지 처리
        let errorMessage = '프로젝트 마감에 실패했습니다.';

        if (error.response) {
          const { status } = error.response;

          switch (status) {
            case 401:
              errorMessage = '인증이 필요합니다.';
              break;
            case 403:
              errorMessage = '프로젝트 소유자만 마감할 수 있습니다.';
              break;
            case 404:
              errorMessage = '요청한 리소스를 찾을 수 없습니다.';
              break;
            case 409:
              errorMessage = '마감 또는 종료된 프로젝트는 수정할 수 없습니다.';
              break;
            case 500:
              errorMessage = '서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
              break;
            default:
              errorMessage = error.response.data?.message || errorMessage;
          }
        }

        setCloseErrorMessage(errorMessage);
      } finally {
        setCloseConfirmModalOpen(false);
        setProjectToClose(null);
      }
    }
  };

  // 공고 마감 취소
  const handleCloseCancel = () => {
    setCloseConfirmModalOpen(false);
    setProjectToClose(null);
  };

  // 프로젝트 수정 핸들러
  const handleEditClick = (projectId: number) => {
    navigate(`/leader-project-edit/${projectId}`);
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
                <ProjectListCard
                  key={project.id}
                  project={project}
                  onDelete={handleDeleteClick}
                  onCloseProject={() => handleCloseProject(project.id)}
                  onEdit={() => handleEditClick(project.id)}
                />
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

      {/* 공고 마감 확인 모달 */}
      {closeConfirmModalOpen && (
        <ConfirmModal
          title="공고 마감"
          message="정말 이 공고를 마감하시겠습니까?&#10;마감 후에는 되돌릴 수 없습니다."
          confirmText="마감하기"
          cancelText="취소"
          onConfirm={handleCloseConfirm}
          onCancel={handleCloseCancel}
          type="danger"
        />
      )}

      {/* 공고 마감 성공 모달 */}
      {closeSuccessModalOpen && (
        <ConfirmModal
          title="마감 완료"
          message="공고가 성공적으로 마감되었습니다."
          confirmText="확인"
          onConfirm={() => setCloseSuccessModalOpen(false)}
        />
      )}

      {/* 공고 마감 에러 모달 */}
      {closeErrorMessage && (
        <ConfirmModal
          title="마감 실패"
          message={closeErrorMessage}
          confirmText="확인"
          onConfirm={() => setCloseErrorMessage('')}
          type="danger"
        />
      )}

      {/* 미구현 기능 모달 */}
      {showNotImplementedModal && (
        <ConfirmModal
          title="알림"
          message="아직 구현중인 기능입니다."
          confirmText="확인"
          onConfirm={() => setShowNotImplementedModal(false)}
        />
      )}
    </div>
  );
}

export default LeaderProjectList;
