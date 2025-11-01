import faviconImage from '@/assets/favicon.png';

export function PageHeader() {
  return (
    <div className="w-full flex justify-between items-start font-pretendard">
      {/* 왼쪽: 타이틀 + 설명 */}
      <div className="flex-1">
        <h1 className="text-3xl font-semibold text-moas-text leading-tight">프로젝트 찾기</h1>
        <p className="text-lg text-moas-gray-7 leading-snug mt-1">
          관심 있는 프로젝트를 살펴보고 지원까지 이어가 보세요
        </p>
      </div>

      <div className="flex-shrink-0 self-end mb-2">
        <img src={faviconImage} alt="Favicon" className="h-18 w-18 object-contain" />
      </div>
    </div>
  );
}
