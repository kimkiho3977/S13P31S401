// src/pages/portfolio/my-portfolio/components/PortfolioWriteCard.tsx
import { Plus } from 'lucide-react';

interface PortfolioWriteCardProps {
  onWrite: () => void;
}

export function PortfolioWriteCard({ onWrite }: PortfolioWriteCardProps) {
  return (
    <div
      onClick={onWrite}
      className="border-2 border-dashed border-gray-300 bg-gray-50 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 hover:bg-gray-100 transition-all duration-300 min-h-[320px] font-pretendard"
    >
      <p className="text-gray-500 text-center mb-4">
        새로운 포트폴리오를 <br />
        등록해보세요
      </p>
      <p className="text-gray-500 text-center mb-4">3 / 5</p>
      <button className="w-12 h-12 rounded-full bg-gray-300 hover:bg-gray-400 flex items-center justify-center transition-colors">
        <Plus className="w-6 h-6 text-gray-600" />
      </button>
    </div>
  );
}
