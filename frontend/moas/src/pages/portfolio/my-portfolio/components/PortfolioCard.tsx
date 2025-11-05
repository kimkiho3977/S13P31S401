// src/pages/portfolio/my-portfolio/components/PortfolioCard.tsx
import { Card } from '@/components/ui/card';
import effectImg from '@/assets/project-post/effect.png';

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

interface PortfolioCardProps {
  id: number;
  image: string;
  title: string;
  categoryId: number;
  createdAt: string;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onClick: (id: number) => void;
}

export function PortfolioCard({
  id,
  image,
  title,
  categoryId,
  createdAt,
  onEdit,
  onDelete,
  onClick,
}: PortfolioCardProps) {
  const category = SUB_CATEGORIES[categoryId] || '기타';

  const handleCardClick = () => {
    onClick(id);
  };

  return (
    <Card
      onClick={handleCardClick}
      className="overflow-hidden group p-0 font-pretendard transition-all duration-300 ease-out hover:-translate-y-1 cursor-pointer"
    >
      {/* 썸네일 헤더 */}
      <div className="relative rounded-t-lg overflow-hidden h-48">
        <img src={image} alt={title} className="w-full h-full object-cover rounded-t-lg" />
        <img
          src={effectImg}
          alt=""
          className="absolute inset-0 w-full h-full object-cover pointer-events-none rounded-t-lg"
        />

        {/* 카테고리 - 왼쪽 위 */}
        <div className="absolute top-3 left-3">
          <span className="bg-black/50 backdrop-blur-sm text-white text-sm font-semibold px-3 py-1 rounded">
            {category}
          </span>
        </div>
      </div>

      {/* 콘텐츠 */}
      <div className="px-2 pt-0 pb-2 space-y-3">
        {/* 제목 */}
        <h3 className="text-base font-bold text-moas-text line-clamp-1 group-hover:text-moas-main transition-colors">
          {title}
        </h3>

        {/* 등록일자 */}
        <p className="text-sm text-moas-gray-6">마지막 수정 {createdAt}</p>

        {/* 수정/삭제 버튼 */}
        <div className="flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(id);
            }}
            className="flex-1 px-4 py-2 bg-moas-gray-2 text-moas-gray-7 rounded hover:bg-moas-gray-3 transition-colors text-sm"
          >
            수정
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(id);
            }}
            className="flex-1 px-4 py-2 bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors text-sm"
          >
            삭제
          </button>
        </div>
      </div>
    </Card>
  );
}
