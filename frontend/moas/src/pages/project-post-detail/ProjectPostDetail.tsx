import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ProjectPostDetailTop } from './components/ProjectPostDetailTop';
import { ProjectPostDetailBottom } from './components/ProjectPostDetailBottom';
import { PageBanner } from '../../components/layout/PageBanner';

// 더미 데이터 (추후 API로 대체)
const DUMMY_PROJECT_DETAIL = {
  id: 1,
  title:
    '3D 디자이너 구합니다 3D 디자이너 구합니다  3D 디자이너 구합니다 3D 디자이너 구합니다 3D 디자이너 구합니다',
  category: '디자인',
  registeredDate: '2025.11.01',
  views: 1234,
  isBookmarked: false,
  thumbnail: '',
  leader: {
    id: 5,
    profileImg: '',
    name: '삼초고려',
    projectCount: 15,
    rating: 4.8,
  },
  description: `우리는 프로젝트를 진행중입니다.
  
우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다. 우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다. 우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다.

우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다. 우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다. 우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다.

우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다. 우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다. 우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다.

우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다. 우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다. 우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다.

우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다. 우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다. 우리는 기업연계 프로젝트를 진행중입니다. 블록체인 기반 협업 매칭 서비스 플랫폼을 만들고 있습니다.

주요 기능:
- 우리는 기업연계 프로젝트를 진행중입니다.
- 블록체인 기반 협업 매칭 서비스 플랫폼
- 자동정산
- NFT

함께 멋진 서비스를 만들어갈 열정적인 팀원을 기다립니다!`,
  recruitArtists: [
    { role: '디자이너', count: 1 },
    { role: '보컬', count: 1 },
    { role: '작곡', count: 1 },
  ],
  startDate: '2025.11.15',
  endDate: '2025.12.31',
  price: 500000,
  location: '서울시 강남구',
  isOnline: false,
};

function ProjectPostDetail() {
  const navigate = useNavigate();

  // 상위에서 북마크 상태 관리
  const [isBookmarked, setIsBookmarked] = useState(DUMMY_PROJECT_DETAIL.isBookmarked);

  const handleBookmarkToggle = () => {
    setIsBookmarked((prev) => !prev);
    console.log('북마크 토글:', !isBookmarked);
    // TODO: API 호출 가능
  };

  const handleChat = () => {
    navigate('/chat', {
      state: {
        projectId: DUMMY_PROJECT_DETAIL.id,
        otherMemberId: DUMMY_PROJECT_DETAIL.leader.id,
        projectTitle: DUMMY_PROJECT_DETAIL.title,
        otherMemberName: DUMMY_PROJECT_DETAIL.leader.name,
        otherMemberProfileUrl: DUMMY_PROJECT_DETAIL.leader.profileImg,
      },
    });
  };

  return (
    <div className="min-h-screen font-pretendard">
      <PageBanner />

      <div className="mx-auto py-8">
        {/* 상단 컴포넌트 */}
        <ProjectPostDetailTop
          project={{ ...DUMMY_PROJECT_DETAIL, isBookmarked }}
          onBookmark={handleBookmarkToggle}
          onChat={handleChat}
        />

        <div className="h-12" />

        {/* 하단 컴포넌트 */}
        <ProjectPostDetailBottom project={DUMMY_PROJECT_DETAIL} />
      </div>
    </div>
  );
}

export default ProjectPostDetail;
