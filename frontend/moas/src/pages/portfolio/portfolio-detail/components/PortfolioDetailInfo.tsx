// src/pages/portfolio-detail/components/PortfolioDetailInfo.tsx

interface PortfolioDetailInfoProps {
  category: string;
  title: string;
  content: string;
  createdAt: string;
}

export function PortfolioDetailInfo({
  category,
  title,
  content,
  createdAt,
}: PortfolioDetailInfoProps) {
  return (
    <div className="space-y-6">
      {/* 카테고리 */}
      <div>
        <h4 className="text-sm font-semibold text-moas-gray-6 mb-2">카테고리</h4>
        <span className="inline-block bg-moas-main/10 text-moas-main text-sm font-semibold px-3 py-1.5 rounded-lg">
          {category}
        </span>
      </div>

      {/* 제목 */}
      <div>
        <h4 className="text-sm font-semibold text-moas-gray-6 mb-2">제목</h4>
        <h2 className="text-2xl font-bold text-moas-text">{title}</h2>
      </div>

      {/* 본문 */}
      <div>
        <h4 className="text-sm font-semibold text-moas-gray-6 mb-2">본문</h4>
        <p className="text-base text-moas-text leading-relaxed whitespace-pre-line">{content}</p>
      </div>

      {/* 작성일자 */}
      <div>
        <h4 className="text-sm font-semibold text-moas-gray-6 mb-2">작성일자</h4>
        <p className="text-sm text-moas-gray-6">{createdAt}</p>
      </div>
    </div>
  );
}
