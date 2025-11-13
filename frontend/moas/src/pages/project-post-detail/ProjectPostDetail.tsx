// src/pages/project-post-detail/ProjectPostDetail.tsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import type { ProjectDetailResponse } from '@/types/project';
import { getProjectById } from '@/api/project';

import { ProjectPostDetailTop } from './components/ProjectPostDetailTop';
import { ProjectPostDetailBottom } from './components/ProjectPostDetailBottom';
import { PageBanner } from '../../components/layout/PageBanner';

function ProjectPostDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [projectData, setProjectData] = useState<ProjectDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadProject = async () => {
      if (!id) {
        console.warn('ID가 없습니다.');
        navigate('/project-post', { replace: true });
        return;
      }

      try {
        setIsLoading(true);
        console.log('Fetching project with id:', id);

        // ⭐ 새로운 API로 프로젝트 상세 정보 조회
        const response = await getProjectById(Number(id));
        console.log('Project detail fetched:', response);

        setProjectData(response);
        // 북마크 상태는 API에서 제공하지 않으므로 기본값 사용
        setIsBookmarked(false);
      } catch (error) {
        console.error('프로젝트 조회 실패:', error);
        alert('프로젝트를 불러오는데 실패했습니다.');
        navigate('/project-post', { replace: true });
      } finally {
        setIsLoading(false);
      }
    };

    loadProject();
  }, [id, navigate]);

  const handleBookmarkToggle = () => {
    setIsBookmarked((prev) => !prev);
    console.log('북마크 토글:', !isBookmarked);
    // TODO: 북마크 API 호출
  };

  const handleChat = () => {
    console.log('채팅 문의하기');

    // TODO: 채팅 기능 구현
    navigate('/chat', {
      state: {
        projectId: projectData?.projectId,
        otherMemberId: projectData?.leader?.userId,
        projectTitle: projectData?.title,
        otherMemberName: projectData?.leader.nickname,
        otherMemberProfileUrl: projectData?.leader.profileImageUrl,
      },
    });
  };

  // 로딩 중
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-moas-main mx-auto mb-4"></div>
          <p className="text-moas-gray-6">프로젝트 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  // 데이터 없음 또는 positions 없음
  if (!projectData || !projectData.positions || projectData.positions.length === 0) {
    console.error('Invalid project data:', projectData);
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-moas-gray-6 mb-4">프로젝트 정보를 찾을 수 없습니다.</p>
          <button
            onClick={() => navigate('/project-post')}
            className="px-4 py-2 bg-moas-main text-white rounded-lg hover:bg-moas-main/90"
          >
            목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  // ISO 8601 형식을 YYYY.MM.DD 형식으로 변환
  const formatDate = (isoString: string): string => {
    const date = new Date(isoString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  };

  // 등록일자
  const registeredDate = formatDate(projectData.createdAt);

  // ProjectPostDetailTop에 전달할 데이터 구성
  const projectDetail = {
    id: projectData.projectId,
    title: projectData.title,
    category: projectData.positions[0]?.categoryName || '기타',
    registeredDate: registeredDate,
    views: projectData.viewCount,
    isBookmarked: isBookmarked,
    thumbnail: projectData.thumbnailUrl || '',
    leader: {
      profileImg: projectData.leader.profileImageUrl || '',
      name: projectData.leader.nickname,
      projectCount: 0, // API에서 제공하지 않음
      rating: projectData.leader.averageRating,
      reviewCount: projectData.leader.reviewCount,
    },
  };

  // ⭐ recruitArtists 생성 (예산 포함)
  const recruitArtists = projectData.positions.map((p) => ({
    role: p.positionName,
    budget: p.budget,
  }));

  // ⭐ ProjectPostDetailBottom에 전달할 데이터 (projectPositionId 포함)
  const projectForBottom = {
    projectId: projectData.projectId,
    title: projectData.title,
    summary: projectData.summary,
    description: projectData.description,
    thumbnailUrl: projectData.thumbnailUrl,
    isOnline: !projectData.province, // province가 null이면 온라인
    province: projectData.province?.nameKo || '',
    district: projectData.district?.nameKo || '',
    startAt: projectData.startAt,
    endAt: projectData.endAt,
    applyDeadline: projectData.applyDeadline,
    positions: projectData.positions, // ⭐ projectPositionId와 positionId 모두 포함
    totalBudget: projectData.positions.reduce((sum, p) => sum + p.budget, 0),
    viewCount: projectData.viewCount,
    createdAt: projectData.createdAt,
    updatedAt: projectData.updatedAt,
  };

  return (
    <div className="min-h-screen font-pretendard">
      <PageBanner />

      <div className="mx-auto py-8">
        <ProjectPostDetailTop
          project={projectDetail}
          onBookmark={handleBookmarkToggle}
          onChat={handleChat}
        />

        <div className="h-12" />

        <ProjectPostDetailBottom
          project={projectForBottom}
          description={projectData.description}
          recruitArtists={recruitArtists}
        />
      </div>
    </div>
  );
}

export default ProjectPostDetail;
