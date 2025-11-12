// src/pages/project-post/Mybookmark.tsx
import { useState } from 'react';

import type { Project } from '@/types/project';

import { BookmarkConfirmationModal, ProjectList } from './components';

import faviconImage from '@/assets/favicon.png';

interface PageHeaderProps {
  title: string;
  description: string;
}

function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="w-full flex justify-between items-start font-pretendard">
      <div className="flex-1">
        <h1 className="text-3xl font-semibold text-moas-text leading-tight">{title}</h1>
        <p className="text-lg text-moas-gray-7 leading-snug mt-1">{description}</p>
      </div>
      <div className="flex-shrink-0 self-end mb-2">
        <img src={faviconImage} alt="Favicon" className="h-18 w-18 object-contain" />
      </div>
    </div>
  );
}

// 더미 데이터
const DUMMY_BOOKMARKED_PROJECTS: Project[] = [
  {
    id: 1,
    title: '뮤직비디오 촬영 댄서 모집',
    summary: '뮤직비디오 촬영을 위한 댄서 모집',
    mainCategoryId: 1,
    subCategoryIds: [1, 2],
    price: 500000,
    startDate: '2025.11.10',
    endDate: '2025.11.20',
    startAt: Math.floor(new Date('2025-11-10').getTime() / 1000),
    endAt: Math.floor(new Date('2025-11-20').getTime() / 1000),
    isOnline: false,
    region: '서울 강남구',
    authorProfileImg: '',
    authorName: '김프로',
    isBookmarked: true,
    thumbnail: '',
    thumbnailUrl: '',
    provinceCode: '11',
    province: '서울',
    districtCode: '11680',
    district: '강남구',
    positions: [],
    totalBudget: 500000,
    viewCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    bookmarked: true,
    isClosed: false,
  },
  {
    id: 2,
    title: '앨범 재킷 포토그래퍼 구함',
    summary: '앨범 재킷 촬영을 위한 포토그래퍼 모집',
    mainCategoryId: 2,
    subCategoryIds: [6],
    price: 800000,
    startDate: '2025.11.15',
    endDate: '2025.11.25',
    startAt: Math.floor(new Date('2025-11-15').getTime() / 1000),
    endAt: Math.floor(new Date('2025-11-25').getTime() / 1000),
    isOnline: false,
    region: '서울 마포구',
    authorProfileImg: '',
    authorName: '박감독',
    isBookmarked: true,
    thumbnail: '',
    thumbnailUrl: '',
    provinceCode: '11',
    province: '서울',
    districtCode: '11440',
    district: '마포구',
    positions: [],
    totalBudget: 800000,
    viewCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    bookmarked: true,
    isClosed: false,
  },
  {
    id: 3,
    title: '브랜드 로고 디자인',
    summary: '브랜드 로고 디자인 프로젝트',
    mainCategoryId: 3,
    subCategoryIds: [12],
    price: 1200000,
    startDate: '2025.11.20',
    endDate: '2025.12.10',
    startAt: Math.floor(new Date('2025-11-20').getTime() / 1000),
    endAt: Math.floor(new Date('2025-12-10').getTime() / 1000),
    isOnline: true,
    region: '',
    authorProfileImg: '',
    authorName: '최대표',
    isBookmarked: true,
    thumbnail: '',
    thumbnailUrl: '',
    provinceCode: '',
    province: '',
    districtCode: '',
    district: '',
    positions: [],
    totalBudget: 1200000,
    viewCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    bookmarked: true,
    isClosed: false,
  },
  {
    id: 4,
    title: '라이브 공연 영상 촬영',
    summary: '라이브 공연 영상 촬영 프로젝트',
    mainCategoryId: 2,
    subCategoryIds: [7, 8],
    price: 1500000,
    startDate: '2025.12.01',
    endDate: '2025.12.05',
    startAt: Math.floor(new Date('2025-12-01').getTime() / 1000),
    endAt: Math.floor(new Date('2025-12-05').getTime() / 1000),
    isOnline: false,
    region: '부산 해운대구',
    authorProfileImg: '',
    authorName: '이감독',
    isBookmarked: true,
    thumbnail: '',
    thumbnailUrl: '',
    provinceCode: '26',
    province: '부산',
    districtCode: '26350',
    district: '해운대구',
    positions: [],
    totalBudget: 1500000,
    viewCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    bookmarked: true,
    isClosed: false,
  },
];

export default function MyBookmark() {
  const [projects, setProjects] = useState<Project[]>(DUMMY_BOOKMARKED_PROJECTS);
  const [showModal, setShowModal] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  const handleBookmarkClick = (id: number) => {
    setSelectedProjectId(id);
    setShowModal(true);
  };

  const handleConfirmRemove = () => {
    if (selectedProjectId !== null) {
      setProjects((prev) => prev.filter((project) => project.id !== selectedProjectId));
    }
    setShowModal(false);
    setSelectedProjectId(null);
  };

  const handleCancelRemove = () => {
    setShowModal(false);
    setSelectedProjectId(null);
  };

  return (
    <div className="min-h-screen">
      <PageHeader
        title="관심있는 프로젝트"
        description="관심 프로젝트를 선별하셨군요. 이제 지원으로 한 걸음 더 나아가보세요"
      />

      <div className="mt-8">
        <ProjectList projects={projects} onBookmark={handleBookmarkClick} />
      </div>

      <BookmarkConfirmationModal
        isOpen={showModal}
        onConfirm={handleConfirmRemove}
        onCancel={handleCancelRemove}
      />
    </div>
  );
}
