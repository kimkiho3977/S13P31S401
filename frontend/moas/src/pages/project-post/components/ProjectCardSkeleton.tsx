// src/pages/project-post/components/ProjectCardSkeleton.tsx

import { Card } from '@/components/ui/card';

export function ProjectCardSkeleton() {
  return (
    <Card className="overflow-hidden p-0 font-pretendard animate-pulse">
      {/* 썸네일 영역 */}
      <div className="relative rounded-t-lg overflow-hidden h-48 bg-moas-gray-2">
        <div className="absolute top-3 left-3">
          <div className="bg-moas-gray-3 h-7 w-20 rounded" />
        </div>
        <div className="absolute bottom-3 right-3">
          <div className="bg-moas-gray-3 h-7 w-24 rounded" />
        </div>
      </div>

      {/* 콘텐츠 */}
      <div className="px-2 pt-0 pb-2 space-y-3">
        {/* 소분류 키워드 */}
        <div className="flex flex-wrap gap-2">
          <div className="bg-moas-gray-2 h-6 w-16 rounded" />
          <div className="bg-moas-gray-2 h-6 w-20 rounded" />
        </div>

        {/* 제목 */}
        <div className="bg-moas-gray-2 h-5 w-full rounded" />

        {/* 기간 */}
        <div className="bg-moas-gray-2 h-4 w-3/4 rounded" />

        {/* 하단 정보 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-moas-gray-2 h-6 w-16 rounded" />
            <div className="bg-moas-gray-2 h-4 w-12 rounded" />
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-moas-gray-3 w-6 h-6 rounded-full" />
            <div className="bg-moas-gray-2 h-4 w-16 rounded" />
          </div>
        </div>
      </div>
    </Card>
  );
}

export function ProjectListSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-6 py-0">
      {[...Array(8)].map((_, idx) => (
        <ProjectCardSkeleton key={idx} />
      ))}
    </div>
  );
}
