// src/pages/portfolio/my-portfolio/components/PortfolioList.tsx
import { useState } from 'react';
import { PortfolioCard } from './PortfolioCard';
import { PortfolioWriteCard } from './PortfolioWriteCard';
import { PortfolioDetailModal } from '@/pages/portfolio/portfolio-detail/PortfolioDetailModal';
import type { Portfolio } from '../MyPortfolio';

interface PortfolioListProps {
  portfolios: Portfolio[];
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onWrite: () => void;
}

export function PortfolioList({ portfolios, onEdit, onDelete, onWrite }: PortfolioListProps) {
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<number | null>(null);

  const handleCardClick = (id: number) => {
    setSelectedPortfolioId(id);
  };

  const handleCloseModal = () => {
    setSelectedPortfolioId(null);
  };

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-0">
        {portfolios.map((portfolio) => (
          <PortfolioCard
            key={portfolio.id}
            {...portfolio}
            onEdit={onEdit}
            onDelete={onDelete}
            onClick={handleCardClick}
          />
        ))}
        <PortfolioWriteCard onWrite={onWrite} />
      </div>

      {/* 포트폴리오 상세 모달 */}
      {selectedPortfolioId && (
        <PortfolioDetailModal
          isOpen={!!selectedPortfolioId}
          onClose={handleCloseModal}
          portfolioId={selectedPortfolioId}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}
    </>
  );
}
