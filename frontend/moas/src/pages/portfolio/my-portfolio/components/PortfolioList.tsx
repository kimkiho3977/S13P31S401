// src/pages/portfolio/my-portfolio/components/PortfolioList.tsx
import { PortfolioCard } from './PortfolioCard';
import { PortfolioWriteCard } from './PortfolioWriteCard';
import type { Portfolio } from '../MyPortfolio';

interface PortfolioListProps {
  portfolios: Portfolio[];
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onWrite: () => void;
}

export function PortfolioList({ portfolios, onEdit, onDelete, onWrite }: PortfolioListProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-0">
      {portfolios.map((portfolio) => (
        <PortfolioCard key={portfolio.id} {...portfolio} onEdit={onEdit} onDelete={onDelete} />
      ))}
      <PortfolioWriteCard onWrite={onWrite} />
    </div>
  );
}
