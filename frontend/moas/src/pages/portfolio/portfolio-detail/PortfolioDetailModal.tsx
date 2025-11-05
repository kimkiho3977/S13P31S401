// src/pages/portfolio-detail/PortfolioDetailModal.tsx

import { X } from 'lucide-react';
import { PortfolioDetailHeader } from './components/PortfolioDetailHeader';
import { PortfolioDetailInfo } from './components/PortfolioDetailInfo';
import { PortfolioDetailImages } from './components/PortfolioDetailImages';

interface PortfolioDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  portfolioId: number;
  onEdit?: (id: number) => void;
  onDelete?: (id: number) => void;
}

// 임시 하드코딩 데이터
const MOCK_PORTFOLIO = {
  id: 1,
  profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
  userName: '김아티스트',
  categoryId: 6,
  title: '2024 봄 포토 프로젝트',
  content: `이번 프로젝트는 봄의 따뜻한 햇살과 자연의 생동감을 담아낸 작업입니다.
  
총 3개월간의 촬영 기간을 거쳐 완성되었으며, 다양한 로케이션에서 촬영이 진행되었습니다.

주요 컨셉은 "자연과의 조화"였으며, 피사체와 배경의 완벽한 균형을 맞추는 데 집중했습니다.`,
  createdAt: '2024.03.15',
  images: [
    'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800',
    'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=800',
    'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800',
  ],
};

const SUB_CATEGORIES: Record<number, string> = {
  1: '댄서',
  2: '뮤지션',
  3: 'DJ',
  4: '가수',
  5: '기타',
  6: '포토그래퍼',
  7: '영상 감독',
  8: '크리에이터',
  9: '배우',
  10: '모델',
  11: '일러스트레이터',
  12: '그래픽 디자이너',
  13: '그래피티 디자이너',
  14: '타투이스트',
  15: '3D 아티스트',
  16: '모션그래픽 디자이너',
  17: '기타',
};

export function PortfolioDetailModal({
  isOpen,
  onClose,
  portfolioId,
  onEdit,
  onDelete,
}: PortfolioDetailModalProps) {
  if (!isOpen) return null;

  const portfolio = MOCK_PORTFOLIO;
  const category = SUB_CATEGORIES[portfolio.categoryId] || '기타';

  const handleEdit = () => {
    onEdit?.(portfolioId);
    onClose();
  };

  const handleDelete = () => {
    onDelete?.(portfolioId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 font-pretendard">
      <div className="bg-white rounded-2xl w-[90vw] max-w-6xl max-h-[90vh] flex flex-col shadow-xl">
        {/* 헤더 */}
        <div className="flex items-center justify-between p-4 border-b border-moas-gray-3">
          <PortfolioDetailHeader
            profileImage={portfolio.profileImage}
            userName={portfolio.userName}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
          <button
            onClick={onClose}
            className="text-moas-gray-6 hover:text-moas-text transition-colors ml-4"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* 스크롤 가능한 본문 컨테이너 */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* 왼쪽: Info (1/3) */}
            <div className="lg:w-1/3">
              <PortfolioDetailInfo
                category={category}
                title={portfolio.title}
                content={portfolio.content}
                createdAt={portfolio.createdAt}
              />
            </div>

            {/* 오른쪽: Images (2/3) */}
            <div className="lg:w-2/3">
              <PortfolioDetailImages images={portfolio.images} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
