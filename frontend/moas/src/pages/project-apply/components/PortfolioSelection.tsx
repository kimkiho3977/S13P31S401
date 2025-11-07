// src/pages/project-apply/components/PortfolioSelection.tsx
import { useState } from 'react';
import { FileText, Calendar } from 'lucide-react';
import { PortfolioSelectModal } from './PortfolioSelectModal';

interface Portfolio {
  id: number;
  category: string;
  title: string;
  createdAt: string;
}

interface PortfolioSelectionProps {
  selectedPortfolio: Portfolio;
  onPortfolioChange: (portfolio: Portfolio) => void;
}

export function PortfolioSelection({
  selectedPortfolio,
  onPortfolioChange,
}: PortfolioSelectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-moas-text">포트폴리오 선택</h2>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-moas-main text-white rounded-lg hover:bg-moas-main/90 transition-colors font-semibold"
          >
            포트폴리오 변경
          </button>
        </div>

        {/* 선택된 포트폴리오 정보 */}
        <div className="border-2 border-moas-gray-3 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-moas-gray-6" />
            <span className="text-sm font-semibold text-moas-gray-6">
              {selectedPortfolio.category}
            </span>
          </div>
          <h3 className="text-lg font-bold text-moas-text">{selectedPortfolio.title}</h3>
          <div className="flex items-center gap-2 text-sm text-moas-gray-6">
            <Calendar className="h-4 w-4" />
            <span>등록일: {selectedPortfolio.createdAt}</span>
          </div>
        </div>
      </div>

      <PortfolioSelectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={(portfolio) => {
          onPortfolioChange(portfolio);
          setIsModalOpen(false);
        }}
        currentSelected={selectedPortfolio.id}
      />
    </>
  );
}
