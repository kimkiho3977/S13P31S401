// src/pages/project-post/Mybookmark.tsx
// src/pages/project-post/MyBookmark.tsx
import { useState } from 'react';
import { ProjectList } from './components/ProjectList';
import faviconImage from '@/assets/favicon.png';
import { X } from 'lucide-react';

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

interface Project {
  id: number;
  title: string;
  mainCategoryId: number;
  subCategoryIds: number[];
  price: number;
  startDate: string;
  endDate: string;
  isOnline: boolean;
  region: string;
  authorProfileImg: string;
  authorName: string;
  isBookmarked: boolean;
  thumbnail?: string;
}

// 더미 데이터
const DUMMY_BOOKMARKED_PROJECTS: Project[] = [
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
  {
    id: 4,
    title: '라이브 공연 영상 촬영',
    mainCategoryId: 2,
    subCategoryIds: [7, 8],
    price: 1500000,
    startDate: '2025.12.01',
    endDate: '2025.12.05',
    isOnline: false,
    region: '부산 해운대구',
    authorProfileImg: '',
    authorName: '이감독',
    isBookmarked: true,
  },
];

interface ConfirmModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmModal({ isOpen, onConfirm, onCancel }: ConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 font-pretendard">
      <div className="bg-white rounded-2xl w-[400px] flex flex-col shadow-xl">
        <div className="flex items-center justify-between p-6 border-b border-moas-gray-3">
          <h2 className="text-xl font-semibold text-moas-text">북마크 해제</h2>
          <button
            onClick={onCancel}
            className="text-moas-gray-6 hover:text-moas-text transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-moas-text text-center">정말 북마크를 해제하시겠습니까?</p>
        </div>

        <div className="p-6 border-t border-moas-gray-3 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-3 rounded-lg border border-moas-gray-3 text-moas-gray-7 font-medium hover:bg-moas-gray-1 transition-colors"
          >
            취소
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-3 rounded-lg bg-moas-main text-moas-text font-medium hover:opacity-90 transition-opacity"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}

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

      <ConfirmModal
        isOpen={showModal}
        onConfirm={handleConfirmRemove}
        onCancel={handleCancelRemove}
      />
    </div>
  );
}
