// src/pages/project-apply/components/PortfolioSelectModal.tsx
import { X, FileText, Calendar } from 'lucide-react';

interface Portfolio {
  id: number;
  category: string;
  title: string;
  createdAt: string;
}

interface PortfolioSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (portfolio: Portfolio) => void;
  currentSelected: number;
}

// 임시 포트폴리오 데이터
const SAMPLE_PORTFOLIOS: Portfolio[] = [
  { id: 1, category: '3D 아티스트', title: '캐릭터 모델링 포트폴리오', createdAt: '2024.11.01' },
  { id: 2, category: '3D 아티스트', title: '건축 비주얼라이제이션', createdAt: '2024.10.15' },
  { id: 3, category: '모션그래픽 디자이너', title: '브랜드 모션 그래픽', createdAt: '2024.09.20' },
  { id: 4, category: '3D 아티스트', title: '제품 렌더링 작업물', createdAt: '2024.08.10' },
  { id: 5, category: '일러스트레이터', title: '일러스트 작업 모음', createdAt: '2024.07.05' },
];

export function PortfolioSelectModal({
  isOpen,
  onClose,
  onSelect,
  currentSelected,
}: PortfolioSelectModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 p-6 space-y-6 max-h-[80vh] flex flex-col">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-moas-gray-6 hover:text-moas-text transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Title */}
        <h2 className="text-xl font-bold text-moas-text">포트폴리오 선택</h2>

        {/* Portfolio List */}
        <div className="flex-1 overflow-y-auto space-y-3">
          {SAMPLE_PORTFOLIOS.map((portfolio) => (
            <button
              key={portfolio.id}
              onClick={() => onSelect(portfolio)}
              className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                currentSelected === portfolio.id
                  ? 'border-moas-main bg-moas-main/10'
                  : 'border-moas-gray-3 hover:border-moas-gray-4'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-moas-gray-6" />
                  <span className="text-sm font-semibold text-moas-gray-6">
                    {portfolio.category}
                  </span>
                </div>
                <h3 className="font-bold text-moas-text">{portfolio.title}</h3>
                <div className="flex items-center gap-2 text-sm text-moas-gray-6">
                  <Calendar className="h-4 w-4" />
                  <span>등록일: {portfolio.createdAt}</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full px-4 py-2 border border-moas-gray-3 text-moas-gray-6 rounded-lg hover:bg-moas-gray-1 transition-colors font-semibold"
        >
          닫기
        </button>
      </div>
    </div>
  );
}
