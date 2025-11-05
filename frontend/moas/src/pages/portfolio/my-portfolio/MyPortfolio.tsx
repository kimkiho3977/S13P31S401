// src/pages/portfolio/my-portfolio/MyPortfolio.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { PortfolioGuide } from './components/PortfolioGuide';
import { PortfolioListHeader } from './components/PortfolioListHeader';
import { PortfolioList } from './components/PortfolioList';

export interface Portfolio {
  id: number;
  image: string;
  title: string;
  categoryId: number;
  createdAt: string;
}

// 더미 데이터
const DUMMY_PORTFOLIOS: Portfolio[] = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400',
    title: '나의 그래픽 디자인 프로젝트 포트폴리오',
    categoryId: 12, // 그래픽 디자이너
    createdAt: '2025.10.15',
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=400',
    title: '2025년 프로젝트 모음 2025년 프로젝트 모음 2025년 프로젝트 모음',
    categoryId: 11, // 일러스트레이터
    createdAt: '2025.09.28',
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400',
    title: '나의 마지막 포폴',
    categoryId: 8,
    createdAt: '2025.09.10',
  },
];

function MyPortfolio() {
  const navigate = useNavigate();
  const [portfolios, setPortfolios] = useState<Portfolio[]>(DUMMY_PORTFOLIOS);

  const handleWrite = () => {
    navigate('/write-portfolio');
  };

  const handleEdit = (id: number) => {
    console.log('수정:', id);
    // TODO: 포트폴리오 수정 로직
    // navigate(`/write-portfolio/${id}`); // 수정 시에도 같은 페이지 사용 가능
  };

  const handleDelete = (id: number) => {
    if (confirm('정말 삭제하시겠습니까?')) {
      setPortfolios((prev) => prev.filter((p) => p.id !== id));
    }
  };

  return (
    <div className="min-h-screen">
      <PageHeader
        title="나의 포트폴리오"
        description="작업물을 공유하고 나만의 포트폴리오를 만들어보세요"
      />

      <div className="mt-6">
        <PortfolioGuide />
      </div>

      <div className="h-12"></div>

      <div className="mt-8">
        <PortfolioListHeader />
        <PortfolioList
          portfolios={portfolios}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onWrite={handleWrite}
        />
      </div>
    </div>
  );
}

export default MyPortfolio;
