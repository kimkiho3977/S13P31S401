/**
 * ArtistPortfolioModal Component
 *
 * Props:
 * - isOpen (boolean): 모달 열림 상태
 * - onClose (function): 모달 닫기 핸들러
 * - artistId (number): 아티스트 ID
 * - artistName (string): 아티스트 이름
 *
 * Description:
 * 아티스트의 포트폴리오 목록을 보여주는 모달 컴포넌트
 */

import { useState } from 'react';
import { X } from 'lucide-react';
import { PortfolioDetailModal } from '@/pages/portfolio/portfolio-detail/PortfolioDetailModal';

interface PortfolioItem {
  portfolioId: number;
  positionName: string;
  title: string;
  thumbnailUrl: string;
  createdAt: string;
}

interface ArtistPortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
  artistId: number;
  artistName: string;
}

// 더미 포트폴리오 데이터
const DUMMY_PORTFOLIOS: PortfolioItem[] = [
  {
    portfolioId: 1,
    positionName: '보컬',
    title: '2024 재즈 페스티벌 공연',
    thumbnailUrl: 'https://picsum.photos/400/300?random=1',
    createdAt: '2024-10-15',
  },
  {
    portfolioId: 2,
    positionName: '기타리스트',
    title: '홍대 라이브 클럽 정기공연',
    thumbnailUrl: 'https://picsum.photos/400/300?random=2',
    createdAt: '2024-09-20',
  },
  {
    portfolioId: 3,
    positionName: 'DJ',
    title: '클럽 파티 세트 믹스',
    thumbnailUrl: 'https://picsum.photos/400/300?random=3',
    createdAt: '2024-08-10',
  },
];

export function ArtistPortfolioModal({
  isOpen,
  onClose,
  artistId: _artistId,
  artistName,
}: ArtistPortfolioModalProps) {
  const [portfolios] = useState<PortfolioItem[]>(DUMMY_PORTFOLIOS);
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<number | null>(null);

  const handlePortfolioClick = (portfolioId: number) => {
    setSelectedPortfolioId(portfolioId);
  };

  const handleCloseDetail = () => {
    setSelectedPortfolioId(null);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 font-pretendard">
        <div className="w-[90vw] max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-xl">
          {/* 헤더 */}
          <div className="flex items-center justify-between border-b border-moas-gray-3 p-6">
            <div>
              <h2 className="text-2xl font-bold text-moas-text">{artistName}님의 포트폴리오</h2>
              <p className="mt-1 text-sm text-moas-gray-6">
                총 {portfolios.length}개의 포트폴리오
              </p>
            </div>
            <button
              onClick={onClose}
              className="ml-4 text-moas-gray-6 transition-colors hover:text-moas-text"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* 본문 */}
          <div className="flex-1 overflow-y-auto p-6">
            {portfolios.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <p className="text-lg text-moas-gray-6">등록된 포트폴리오가 없습니다.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {portfolios.map((portfolio) => (
                  <div
                    key={portfolio.portfolioId}
                    onClick={() => handlePortfolioClick(portfolio.portfolioId)}
                    className="group cursor-pointer overflow-hidden rounded-lg border border-moas-gray-3 bg-white transition-all hover:shadow-lg"
                  >
                    {/* 썸네일 */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-moas-gray-1">
                      <img
                        src={portfolio.thumbnailUrl}
                        alt={portfolio.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>

                    {/* 정보 */}
                    <div className="p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="rounded-full bg-moas-main px-3 py-1 text-xs font-medium text-moas-text">
                          {portfolio.positionName}
                        </span>
                        <span className="text-xs text-moas-gray-6">
                          {new Date(portfolio.createdAt).toLocaleDateString('ko-KR')}
                        </span>
                      </div>
                      <h3 className="line-clamp-2 text-base font-bold text-moas-text">
                        {portfolio.title}
                      </h3>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 포트폴리오 상세 모달 */}
      {selectedPortfolioId && (
        <PortfolioDetailModal
          isOpen={true}
          onClose={handleCloseDetail}
          portfolioId={selectedPortfolioId}
        />
      )}
    </>
  );
}
