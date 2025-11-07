// src/pages/artist-project-list/components/ProjectListCard.tsx

// import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

import calendarIcon from '@/assets/icons/calendar.svg';
import mapPinIcon from '@/assets/icons/map-pin.svg';
import moneyBagIcon from '@/assets/icons/money-bag.svg';
import xCircle from '@/assets/icons/x-circle.svg';
import thumbnailImg from '@/assets/project-post/project-thumbnail-dummy/thumbnail2.png';

import type { Project, Section } from '../types';

interface ProjectListCardProps {
  project: Project;
  section: Section;
  onDelete: (id: number) => void;
}

const CATEGORY_STYLES: Record<string, string> = {
  '사진/영상/미디어': 'bg-moas-main text-white w-[118px]',
  '음악/공연': 'bg-moas-artist text-white w-[76px]',
  디자인: 'bg-moas-leader text-white w-[58px]',
};

const STATUS_OVERLAY: Record<string, string> = {
  closed: '모집 마감',
  ongoing: '진행 중',
  pending: '정산 대기',
  settled: '정산 완료',
};

export function ProjectListCard({ project, section, onDelete }: ProjectListCardProps) {
  // const navigate = useNavigate();

  const getCategoryStyle = (category: string) => {
    return CATEGORY_STYLES[category] || '';
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(project.id);
  };

  const handleViewApplicants = (e: React.MouseEvent) => {
    e.stopPropagation();
    // 지원서 보기 로직
  };

  const handleCancelApplication = (e: React.MouseEvent) => {
    e.stopPropagation();
    // 지원 취소 로직
  };

  const showOverlay = project.status !== 'recruiting';
  const overlayText = STATUS_OVERLAY[project.status] || '';

  return (
    <Card className="group cursor-pointer overflow-hidden bg-moas-gray-1 p-4 transition-all duration-300 ease-out hover:-translate-y-1">
      <div className="flex gap-4">
        {/* 썸네일 */}
        <div className="relative shrink-0">
          <img
            src={thumbnailImg}
            alt={project.title}
            className="h-52 w-[288px] rounded-2xl object-cover"
          />
          {/* 상태 오버레이 */}
          {showOverlay && (
            <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/80">
              <span className="font-pretendard text-[32px] font-bold text-white">
                {overlayText}
              </span>
            </div>
          )}
        </div>

        {/* 프로젝트 정보 */}
        <div className="flex flex-1 flex-col justify-between">
          <div className="flex flex-1 justify-between">
            {/* 좌측: 프로젝트 정보 */}
            <div className="flex flex-col justify-between">
              {/* 상단 정보 */}
              <div>
                {/* 카테고리 뱃지 */}
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {project.categories.map((category) => (
                    <Badge
                      key={category}
                      className={`h-[22px] rounded-[20px] px-2.5 font-pretendard text-xs font-medium ${getCategoryStyle(category)}`}
                    >
                      {category}
                    </Badge>
                  ))}
                </div>

                {/* 프로젝트명 */}
                <h3 className="mb-2 font-pretendard text-xl font-bold leading-tight text-moas-black transition-colors group-hover:text-moas-main">
                  {project.title}
                </h3>

                {/* 프로젝트 요약 */}
                <p className="mb-3 font-pretendard text-sm font-normal leading-snug text-moas-gray-8">
                  {project.summary.length > 160
                    ? project.summary.slice(0, 160) + '...'
                    : project.summary}
                </p>

                {/* 날짜/지역/금액 정보 */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <img src={calendarIcon} alt="날짜" className="size-4" />
                    <span className="font-pretendard text-xs font-normal text-moas-text">
                      {project.date}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <img src={mapPinIcon} alt="지역" className="size-4" />
                    <span className="font-pretendard text-xs font-normal text-moas-text">
                      {project.location}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <img src={moneyBagIcon} alt="예산" className="size-4" />
                    <span className="font-pretendard text-xs font-normal text-moas-text">
                      {project.budget}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 우측: 삭제 아이콘 */}
            <div className="flex items-start gap-2">
              <button
                onClick={handleDelete}
                className="flex size-5 items-center justify-center transition-transform hover:scale-110"
              >
                <img src={xCircle} alt="삭제하기" className="size-5" />
              </button>
            </div>
          </div>

          {/* 하단 버튼 */}
          <div className="mt-4 flex gap-2">
            {section === 'applications' && (
              <>
                <Button
                  onClick={handleViewApplicants}
                  className="h-9 flex-1 rounded-lg bg-moas-main font-pretendard text-sm font-bold text-moas-black hover:bg-moas-main/90"
                >
                  지원서 확인
                </Button>
                {project.status === 'recruiting' && (
                  <Button
                    onClick={handleCancelApplication}
                    className="h-9 flex-1 rounded-lg bg-white font-pretendard text-sm font-bold text-moas-black hover:bg-moas-gray-1"
                  >
                    지원 취소
                  </Button>
                )}
              </>
            )}
            {section === 'contracts' && (
              <Button
                onClick={handleViewApplicants}
                className="h-9 flex-1 rounded-lg bg-moas-main font-pretendard text-sm font-bold text-moas-black hover:bg-moas-main/90"
              >
                계약 상세보기
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
