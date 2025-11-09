// src/pages/project-post-detail/ProjectPostDetail.tsx
// // 더미 데이터 (추후 API로 대체)
// const DUMMY_PROJECT_DETAIL = {
//   id: 1,
//   title:
//     '3D 디자이너 구합니다 3D 디자이너 구합니다  3D 디자이너 구합니다 3D 디자이너 구합니다 3D 디자이너 구합니다',
//   category: '디자인',
//   registeredDate: '2025.11.01',
//   views: 1234,
//   isBookmarked: false,
//   thumbnail: '',
//   leader: {
//     id: 5,
//     profileImg: '',
//     name: '삼초고려',
//     projectCount: 15,
//     rating: 4.8,
//   },
//   description: `우리는 프로젝트를 진행중입니다.

// 우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다. 우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다. 우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다.

import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { PageBanner } from '../../components/layout/PageBanner';
import { ProjectPostDetailTop } from './components/ProjectPostDetailTop';
import { ProjectPostDetailBottom } from './components/ProjectPostDetailBottom';
import type { ProjectItem, Project } from '@/types/project';
import { getProjects } from '@/api/project';

// Unix timestamp를 날짜 문자열로 변환
function formatDate(timestamp: string | number | undefined): string {
  if (!timestamp) return '미정';

  // 이미 문자열 형식인 경우
  if (typeof timestamp === 'string' && timestamp.includes('.')) {
    return timestamp;
  }

  // "X월 X일" 형식인 경우
  if (typeof timestamp === 'string' && timestamp.includes('월')) {
    return timestamp;
  }

  const date = new Date(Number(timestamp) * 1000);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}.${month}.${day}`;
}

function ProjectPostDetail() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [isBookmarked, setIsBookmarked] = useState(false);
  // const [isBookmarked, setIsBookmarked] = useState(DUMMY_PROJECT_DETAIL.isBookmarked);
  const [projectData, setProjectData] = useState<ProjectItem | Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadProject = async () => {
      // location.state에서 프로젝트 데이터 가져오기 (Project 또는 ProjectItem 타입)
      const projectFromState = location.state?.project as (ProjectItem | Project) | undefined;

      if (projectFromState) {
        console.log('Using project from state:', projectFromState);
        setProjectData(projectFromState);
        setIsBookmarked(projectFromState.bookmarked || false);
        setIsLoading(false);
      } else if (id) {
        // state에 데이터가 없으면 API로 프로젝트 조회
        try {
          console.log('Fetching project with id:', id);
          setIsLoading(true);
          const response = await getProjects({ size: 100 });
          const foundProject = response.items.find((item) => item.id === Number(id));

          if (foundProject) {
            console.log('Found project:', foundProject);
            setProjectData(foundProject);
            setIsBookmarked(foundProject.bookmarked || false);
          } else {
            console.warn('프로젝트를 찾을 수 없습니다.');
            alert('프로젝트를 찾을 수 없습니다.');
            navigate('/project-post', { replace: true });
          }
        } catch (error) {
          console.error('프로젝트 조회 실패:', error);
          alert('프로젝트를 불러오는데 실패했습니다.');
          navigate('/project-post', { replace: true });
        } finally {
          setIsLoading(false);
        }
      } else {
        console.warn('ID가 없습니다.');
        navigate('/project-post', { replace: true });
      }
    };

    loadProject();
  }, [id, location.state, navigate]);

  const handleBookmarkToggle = () => {
    setIsBookmarked((prev) => !prev);
    console.log('북마크 토글:', !isBookmarked);
    // TODO: 북마크 API 호출
  };

  const handleChat = () => {
    console.log('채팅 문의하기');
    // const projectFromState = location.state?.project as (ProjectItem | Project) | undefined;

    // TODO: 채팅 기능 구현
    // navigate('/chat', {
    //   state: {
    //     projectId: projectFromState?.id,
    //     otherMemberId: projectFromState?.leader?.id,
    //     projectTitle: projectFromState?.title,
    //     otherMemberName: projectFromState?.leader.name,
    //     otherMemberProfileUrl: projectFromState?.leader.profileImg,
    //   },
    // });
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

  // 여기서부터는 projectData와 positions가 확실히 존재함
  // Project 타입인 경우 startDate/endDate, ProjectItem 타입인 경우 startAt/endAt 처리
  const startDate =
    'startDate' in projectData ? projectData.startDate : formatDate(projectData.startAt);
  const endDate = 'endDate' in projectData ? projectData.endDate : formatDate(projectData.endAt);

  // createdAt을 등록일자로 사용
  const registeredDate = projectData.createdAt
    ? new Date(Number(projectData.createdAt) * 1000).toISOString().split('T')[0].replace(/-/g, '.')
    : new Date().toISOString().split('T')[0].replace(/-/g, '.');

  // ProjectPostDetailTop에 전달할 데이터 구성
  const projectDetail = {
    id: projectData.id,
    title: projectData.title,
    category: projectData.positions[0]?.categoryName || '기타',
    registeredDate: registeredDate,
    views: projectData.viewCount || 0,
    isBookmarked: isBookmarked,
    thumbnail:
      projectData.thumbnailUrl || ('thumbnail' in projectData ? projectData.thumbnail : ''),
    leader: {
      profileImg: 'authorProfileImg' in projectData ? projectData.authorProfileImg : '',
      name: 'authorName' in projectData ? projectData.authorName : '프로젝트 리더',
      projectCount: 0,
      rating: 0,
    },
  };

  // recruitArtists 안전하게 생성
  const recruitArtists = projectData.positions.map((p) => ({
    role: p.positionName,
    count: 1,
  }));

  // ProjectItem 형태로 변환 (ProjectPostDetailBottom에 전달)
  const projectItemForBottom: ProjectItem = {
    id: projectData.id,
    title: projectData.title,
    summary: projectData.summary,
    thumbnailUrl: projectData.thumbnailUrl,
    isOnline: projectData.isOnline,
    provinceCode: projectData.provinceCode,
    province: projectData.province,
    districtCode: projectData.districtCode,
    district: projectData.district,
    startAt: projectData.startAt,
    endAt: projectData.endAt,
    positions: projectData.positions,
    totalBudget: projectData.totalBudget,
    viewCount: projectData.viewCount,
    createdAt: projectData.createdAt,
    updatedAt: projectData.updatedAt,
    bookmarked: projectData.bookmarked,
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
          project={projectItemForBottom}
          description={projectData.summary || projectData.title}
          recruitArtists={recruitArtists}
        />
      </div>
    </div>
  );
}

export default ProjectPostDetail;
