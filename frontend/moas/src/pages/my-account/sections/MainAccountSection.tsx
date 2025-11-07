import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { BookmarkConfirmationModal, ProjectList } from '@/pages/project-post/components';
import { Button } from '@/components/ui';
import type { Project } from '@/types/project';
import { useMemberStore } from '@/store/memberStore';
import { useAuth } from '@/hooks/useAuth';

const DUMMY_DATA_ONGOING = [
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
];

const DUMMY_DATA_BOOKMARKED = [
  {
    id: 1,
    title: '뮤직비디오 촬영 댄서 모집',
    mainCategoryId: 1,
    subCategoryIds: [1, 2],
    price: 500000,
    startDate: '2025.11.10',
    endDate: '2025.11.20',
    isOnline: false,
    region: '서울 강남구',
    authorProfileImg: '',
    authorName: '김프로',
    isBookmarked: true,
  },
  {
    id: 2,
    title: '앨범 재킷 포토그래퍼 구함',
    mainCategoryId: 2,
    subCategoryIds: [6],
    price: 800000,
    startDate: '2025.11.15',
    endDate: '2025.11.25',
    isOnline: false,
    region: '서울 마포구',
    authorProfileImg: '',
    authorName: '박감독',
    isBookmarked: true,
  },
  {
    id: 3,
    title: '브랜드 로고 디자인',
    mainCategoryId: 3,
    subCategoryIds: [12],
    price: 1200000,
    startDate: '2025.11.20',
    endDate: '2025.12.10',
    isOnline: true,
    region: '',
    authorProfileImg: '',
    authorName: '최대표',
    isBookmarked: true,
  },
];

const MainAccountSection = () => {
  const [ongoingProjects, setOngoingProjects] = useState<Project[]>([]);
  const [bookmarkedProjects, setBookmarkedProjects] = useState<Project[]>([]);
  const [isBookmarkModalOpen, setIsBookmarkConfirmationModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  const navigate = useNavigate();

  const { memberInfo } = useMemberStore();
  const { getUserInfoFromStorage } = useAuth();

  const userInfo = getUserInfoFromStorage();
  const role = userInfo?.role ?? 'ARTIST';
  const isArtist = role === 'ARTIST';

  const {
    appliedProjectCount = 0,
    inProgressProjectCount = 0,
    completedProjectCount = 0,
  } = memberInfo ?? {};

  // TODO: 모집 카운트 필드 추가 필요
  const projectStats = [
    { title: isArtist ? '지원' : '모집', count: appliedProjectCount },
    { title: '진행 중', count: inProgressProjectCount },
    { title: '완료', count: completedProjectCount },
  ];

  useEffect(() => {
    setOngoingProjects(DUMMY_DATA_ONGOING);
    setBookmarkedProjects(DUMMY_DATA_BOOKMARKED);
  }, []);

  const handleSeeProjects = () => navigate(`/${isArtist ? 'artist' : 'leader'}-project-list`);
  const handleSeeAllOngoing = () => navigate(`/${isArtist ? 'artist' : 'leader'}-project-list`);
  const handleSeeAllBookmarked = () => navigate('/my-bookmark');

  const handleBookmarkClick = (projectId: number) => {
    const project = [...ongoingProjects, ...bookmarkedProjects].find((p) => p.id === projectId);

    if (!project) return;

    if (project.isBookmarked) {
      // 🔹 If already bookmarked → ask for confirmation to unbookmark
      setSelectedProjectId(projectId);
      setIsBookmarkConfirmationModalOpen(true);
    } else {
      // 🔹 If not bookmarked → directly bookmark (no modal)
      console.log('Bookmarked project ID:', projectId);
      // TODO: Call API to bookmark
      setOngoingProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, isBookmarked: true } : p)),
      );
      setBookmarkedProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, isBookmarked: true } : p)),
      );
    }
  };

  const handleConfirmBookmark = () => {
    if (selectedProjectId !== null) {
      console.log('Confirmed unbookmark for project ID:', selectedProjectId);
      // TODO: Call API to unbookmark

      setOngoingProjects((prev) =>
        prev.map((p) => (p.id === selectedProjectId ? { ...p, isBookmarked: false } : p)),
      );
      setBookmarkedProjects((prev) =>
        prev.map((p) => (p.id === selectedProjectId ? { ...p, isBookmarked: false } : p)),
      );
    }

    setIsBookmarkConfirmationModalOpen(false);
    setSelectedProjectId(null);
  };

  const handleCancelBookmark = () => {
    setIsBookmarkConfirmationModalOpen(false);
    setSelectedProjectId(null);
  };

  return (
    <div className="flex-1 flex flex-col space-y-8">
      <h1 className="text-3xl font-bold mb-6">마이 페이지</h1>
      {/* 프로젝트 요약 */}
      <div>
        <h3 className="text-lg font-semibold mb-4">프로젝트</h3>
        <div className="flex gap-4">
          {projectStats.map(({ title, count }) => (
            <div
              key={title}
              className="flex flex-col items-start w-40 p-6 bg-moas-white rounded-2xl space-y-6 shadow-sm"
              onClick={handleSeeProjects}
            >
              <p className="text-sm text-gray-500">{title}</p>
              <p className="text-xl font-bold">{count}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 진행 중인 프로젝트 */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">{`${isArtist ? '진행' : '모집'}`} 중인 프로젝트</h3>
          <Button variant="link" size="sm" className="text-gray-500" onClick={handleSeeAllOngoing}>
            모두 보기 &gt;
          </Button>
        </div>
        <ProjectList projects={ongoingProjects} onBookmark={handleBookmarkClick} />
      </div>

      {/* 관심있는 프로젝트 */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">관심있는 프로젝트</h3>
          <Button
            variant="link"
            size="sm"
            className="text-gray-500"
            onClick={handleSeeAllBookmarked}
          >
            모두 보기 &gt;
          </Button>
        </div>
        <ProjectList projects={bookmarkedProjects} onBookmark={handleBookmarkClick} />
      </div>

      <BookmarkConfirmationModal
        isOpen={isBookmarkModalOpen}
        onConfirm={handleConfirmBookmark}
        onCancel={handleCancelBookmark}
      />
    </div>
  );
};

export default MainAccountSection;
