// src/pages/admin/projectPost/ProjectPost.tsx
import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import {
  getLeaderProjects,
  getProjectDetail,
  deleteProject,
  getArtistApplications,
  type LeaderProject,
  type ArtistApplication,
  type ProjectDetail,
} from '@/api/admin/project';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ArtistApplicationModal } from './components/ArtistApplicationModal';
import { ProjectStatsView } from './components/ProjectStatsView';

type MainTab = 'announcement' | 'application';
type AnnouncementTab = 'all' | 'search' | 'stats';
type ApplicationTab = 'all' | 'search';
type SearchType = 'memberId' | 'keyword';

export const ProjectPost = () => {
  // 메인 탭 상태
  const [mainTab, setMainTab] = useState<MainTab>('announcement');
  const [announcementTab, setAnnouncementTab] = useState<AnnouncementTab>('all');
  const [applicationTab, setApplicationTab] = useState<ApplicationTab>('all');

  // 프로젝트 공고 상태
  const [leaderProjects, setLeaderProjects] = useState<LeaderProject[]>([]);
  const [leaderPage, setLeaderPage] = useState(0);
  const [leaderTotalPages, setLeaderTotalPages] = useState(0);
  const [leaderLoading, setLeaderLoading] = useState(false);

  // 프로젝트 지원 상태
  const [artistApplications, setArtistApplications] = useState<ArtistApplication[]>([]);
  const [artistPage, setArtistPage] = useState(0);
  const [artistTotalPages, setArtistTotalPages] = useState(0);
  const [artistLoading, setArtistLoading] = useState(false);

  // 검색 상태
  const [searchType, setSearchType] = useState<SearchType>('keyword');
  const [searchValue, setSearchValue] = useState('');

  // 모달 상태
  const [selectedProject, setSelectedProject] = useState<ProjectDetail | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<ArtistApplication | null>(null);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false);

  // 프로젝트 공고 목록 조회
  const fetchLeaderProjects = async (page: number = 0, memberId?: number, keyword?: string) => {
    setLeaderLoading(true);
    try {
      const response = await getLeaderProjects({
        memberId,
        keyword,
        page,
        size: 20,
      });
      setLeaderProjects(response.content);
      setLeaderPage(page);
      setLeaderTotalPages(response.pageInfo.totalPages);
    } catch (error) {
      console.error('프로젝트 목록 조회 실패:', error);
      alert('프로젝트 목록을 불러오는데 실패했습니다.');
    } finally {
      setLeaderLoading(false);
    }
  };

  // 프로젝트 지원 목록 조회
  const fetchArtistApplications = async (page: number = 0, memberId?: number, keyword?: string) => {
    setArtistLoading(true);
    try {
      const response = await getArtistApplications({
        memberId,
        keyword,
        page,
        size: 20,
      });
      setArtistApplications(response.content);
      setArtistPage(page);
      setArtistTotalPages(response.pageInfo.totalPages);
    } catch (error) {
      console.error('지원 목록 조회 실패:', error);
      alert('지원 목록을 불러오는데 실패했습니다.');
    } finally {
      setArtistLoading(false);
    }
  };

  // 초기 로드
  useEffect(() => {
    if (mainTab === 'announcement' && announcementTab === 'all') {
      fetchLeaderProjects();
    } else if (mainTab === 'application' && applicationTab === 'all') {
      fetchArtistApplications();
    }
  }, [mainTab, announcementTab, applicationTab]);

  // 검색 실행
  const handleSearch = () => {
    if (!searchValue.trim()) {
      alert('검색어를 입력해주세요.');
      return;
    }

    const params =
      searchType === 'memberId' ? { memberId: parseInt(searchValue) } : { keyword: searchValue };

    if (mainTab === 'announcement') {
      fetchLeaderProjects(0, params.memberId, params.keyword);
    } else {
      fetchArtistApplications(0, params.memberId, params.keyword);
    }
  };

  // 프로젝트 상세 조회
  const handleProjectClick = async (projectId: number) => {
    try {
      const response = await getProjectDetail(projectId);
      setSelectedProject(response.projectDetail);
      setIsProjectModalOpen(true);
    } catch (error) {
      console.error('프로젝트 상세 조회 실패:', error);
      alert('프로젝트 상세 정보를 불러오는데 실패했습니다.');
    }
  };

  // 프로젝트 삭제
  const handleDeleteProject = async (projectId: number) => {
    try {
      await deleteProject(projectId);
      alert('프로젝트가 삭제되었습니다.');
      setIsProjectModalOpen(false);
      setSelectedProject(null);
      // 목록 새로고침
      if (announcementTab === 'all') {
        fetchLeaderProjects(leaderPage);
      } else {
        handleSearch();
      }
    } catch (error) {
      console.error('프로젝트 삭제 실패:', error);
      alert('프로젝트 삭제에 실패했습니다.');
    }
  };

  // 지원 상세 조회
  const handleApplicationClick = (application: ArtistApplication) => {
    setSelectedApplication(application);
    setIsApplicationModalOpen(true);
  };

  // 날짜 포맷팅
  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  // 페이지네이션
  const renderPagination = (
    currentPage: number,
    totalPages: number,
    onPageChange: (page: number) => void,
  ) => {
    const pages = [];
    const maxVisiblePages = 10;

    let startPage = Math.max(0, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(0, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return (
      <div className="flex items-center justify-center gap-2 mt-6">
        <button
          onClick={() => onPageChange(Math.max(0, currentPage - 1))}
          disabled={currentPage === 0}
          className="px-3 py-1 rounded border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          이전
        </button>
        {pages.map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`px-3 py-1 rounded ${
              page === currentPage
                ? 'bg-blue-500 text-white'
                : 'border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {page + 1}
          </button>
        ))}
        <button
          onClick={() => onPageChange(Math.min(totalPages - 1, currentPage + 1))}
          disabled={currentPage >= totalPages - 1}
          className="px-3 py-1 rounded border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          다음
        </button>
      </div>
    );
  };

  return (
    <div className="p-8 font-pretendard">
      {/* 메인 탭 */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => {
            setMainTab('announcement');
            setAnnouncementTab('all');
          }}
          className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
            mainTab === 'announcement'
              ? 'bg-moas-navy2 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          프로젝트 공고
        </button>
        <button
          onClick={() => {
            setMainTab('application');
            setApplicationTab('all');
          }}
          className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
            mainTab === 'application'
              ? 'bg-moas-navy2 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          프로젝트 지원
        </button>
      </div>

      {/* 서브 탭 */}
      {mainTab === 'announcement' && (
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setAnnouncementTab('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              announcementTab === 'all'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            전체
          </button>
          <button
            onClick={() => setAnnouncementTab('search')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              announcementTab === 'search'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            프로젝트 검색
          </button>
          <button
            onClick={() => setAnnouncementTab('stats')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              announcementTab === 'stats'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            통계
          </button>
        </div>
      )}

      {mainTab === 'application' && (
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setApplicationTab('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              applicationTab === 'all'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            전체
          </button>
          <button
            onClick={() => setApplicationTab('search')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              applicationTab === 'search'
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            검색
          </button>
        </div>
      )}

      {/* 검색 영역 */}
      {((mainTab === 'announcement' && announcementTab === 'search') ||
        (mainTab === 'application' && applicationTab === 'search')) && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">검색 유형</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="memberId"
                    checked={searchType === 'memberId'}
                    onChange={(e) => setSearchType(e.target.value as SearchType)}
                    className="w-4 h-4"
                  />
                  <span className="text-gray-700">회원 ID</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="keyword"
                    checked={searchType === 'keyword'}
                    onChange={(e) => setSearchType(e.target.value as SearchType)}
                    className="w-4 h-4"
                  />
                  <span className="text-gray-700">프로젝트 제목</span>
                </label>
              </div>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {searchType === 'memberId' ? '회원 ID' : '프로젝트 제목'}
              </label>
              <div className="flex gap-2">
                <input
                  type={searchType === 'memberId' ? 'number' : 'text'}
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder={
                    searchType === 'memberId'
                      ? '회원 ID를 입력하세요'
                      : '프로젝트 제목을 입력하세요'
                  }
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleSearch}
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  검색
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 통계 뷰 */}
      {mainTab === 'announcement' && announcementTab === 'stats' && <ProjectStatsView />}

      {/* 프로젝트 공고 목록 */}
      {mainTab === 'announcement' && announcementTab !== 'stats' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          {leaderLoading ? (
            <div className="flex items-center justify-center h-96">
              <div className="text-gray-500">불러오는 중...</div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        프로젝트 ID
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        제목
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        리더 닉네임
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        지원 마감일
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        생성일
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        삭제일
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderProjects.map((project) => (
                      <tr
                        key={project.projectId}
                        onClick={() => handleProjectClick(project.projectId)}
                        className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <td className="px-6 py-4 text-sm text-gray-900">{project.projectId}</td>
                        <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                          {project.title}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {project.memberNickname}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {formatDateTime(project.applyDeadline)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {formatDateTime(project.createdAt)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {project.deletedAt ? (
                            <span className="text-red-600">
                              {formatDateTime(project.deletedAt)}
                            </span>
                          ) : (
                            ''
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {leaderProjects.length === 0 && (
                <div className="text-center py-12 text-gray-500">데이터가 없습니다.</div>
              )}
              {leaderTotalPages > 1 &&
                renderPagination(leaderPage, leaderTotalPages, (page) =>
                  announcementTab === 'all' ? fetchLeaderProjects(page) : handleSearch(),
                )}
            </>
          )}
        </div>
      )}

      {/* 프로젝트 지원 목록 */}
      {mainTab === 'application' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          {artistLoading ? (
            <div className="flex items-center justify-center h-96">
              <div className="text-gray-500">불러오는 중...</div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        지원 ID
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        프로젝트 ID
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        프로젝트 제목
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        회원 ID
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        회원 닉네임
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        상태
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        지원일
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {artistApplications.map((application) => (
                      <tr
                        key={application.applicationId}
                        onClick={() => handleApplicationClick(application)}
                        className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {application.applicationId}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">{application.projectId}</td>
                        <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                          {application.projectTitle}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">{application.memberId}</td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {application.memberNickname}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                              application.status === 'COMPLETED'
                                ? 'bg-green-100 text-green-700'
                                : application.status === 'PENDING'
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : application.status === 'REJECTED'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-blue-100 text-blue-700'
                            }`}
                          >
                            {application.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {formatDateTime(application.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {artistApplications.length === 0 && (
                <div className="text-center py-12 text-gray-500">데이터가 없습니다.</div>
              )}
              {artistTotalPages > 1 &&
                renderPagination(artistPage, artistTotalPages, (page) =>
                  applicationTab === 'all' ? fetchArtistApplications(page) : handleSearch(),
                )}
            </>
          )}
        </div>
      )}

      {/* 모달 */}
      <ProjectDetailModal
        isOpen={isProjectModalOpen}
        onClose={() => {
          setIsProjectModalOpen(false);
          setSelectedProject(null);
        }}
        project={selectedProject}
        onDelete={handleDeleteProject}
      />

      <ArtistApplicationModal
        isOpen={isApplicationModalOpen}
        onClose={() => {
          setIsApplicationModalOpen(false);
          setSelectedApplication(null);
        }}
        application={selectedApplication}
      />
    </div>
  );
};
