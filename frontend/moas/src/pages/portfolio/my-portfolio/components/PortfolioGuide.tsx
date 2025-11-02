// src/pages/portfolio/my-portfolio/components/PortfolioGuide.tsx

import portfolioGuideImg from '@/assets/portfolio-guide.png';

export function PortfolioGuide() {
  return (
    <div className="w-full h-64 rounded-lg overflow-hidden">
      <img src={portfolioGuideImg} alt="Portfolio Guide" className="w-full h-full object-cover" />
    </div>
  );
}
