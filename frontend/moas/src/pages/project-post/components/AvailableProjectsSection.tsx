// src/pages/project-post/components/AvailableProjectsSection.tsx
import { useEffect, useState } from 'react';
import { getAvailableProjects } from '@/api/project';
import type { ProjectItem } from '@/types/project';
import { ProjectListSkeleton } from './ProjectCardSkeleton';
import { ProjectCard } from './ProjectCard';
import type { Project } from '@/types/project';
import { Pagination } from '@/pages/leader-project-list/components/Pagination';
import defaultProfile from '../../../assets/header/default_profile/default_profile_1.png';

// Unix timestamp를 날짜 문자열로 변환하는 함수
function formatUnixTimestamp(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}월 ${day}일`;
}

// API 응답을 Project 타입으로 변환하는 함수
function convertToProject(item: ProjectItem, index: number): Project {
  // 첫 번째 포지션 정보 가져오기
  const firstPosition = item.positions[0];

  // 온라인 여부: province가 null이면 온라인
  const isOnline = !item.province;

  // 날짜 변환
  const startDate = formatUnixTimestamp(Number(item.startAt));
  const endDate = formatUnixTimestamp(Number(item.endAt));

  return {
    id: item.id,
    title: item.title,
    mainCategoryId: 1, // 더미 값
    subCategoryIds: [1], // 더미 값
    price: item.totalBudget,
    startDate: startDate,
    endDate: endDate,
    isOnline: isOnline,
    region: isOnline ? '온라인' : item.district || item.province || '',
    authorProfileImg: defaultProfile,
    authorName: `리더${(index % 20) + 1}`,
    isBookmarked: item.bookmarked,
    thumbnail: item.thumbnailUrl || '',
    // 추가 정보
    categoryName: firstPosition?.categoryName || '기타',
    positionName: firstPosition?.positionName || '포지션',
    // ⭐ 중요: positions 필드 추가 (디테일 페이지에서 필요)
    positions: item.positions,
    // ⭐ 추가 필드들도 전달
    summary: item.summary,
    provinceCode: item.provinceCode,
    province: item.province,
    districtCode: item.districtCode,
    district: item.district,
    startAt: item.startAt,
    endAt: item.endAt,
    totalBudget: item.totalBudget,
    viewCount: item.viewCount,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    bookmarked: item.bookmarked,
    thumbnailUrl: item.thumbnailUrl,
    isClosed: item.isClosed,
  };
}

interface AvailableProjectsSectionProps {
  onBookmark?: (id: number) => void;
}

const ITEMS_PER_PAGE = 16;

export function AvailableProjectsSection({ onBookmark }: AvailableProjectsSectionProps) {
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      setIsLoading(true);
      try {
        // 0.5초 최소 로딩 시간 보장
        const [response] = await Promise.all([
          getAvailableProjects(),
          new Promise((resolve) => setTimeout(resolve, 500)),
        ]);

        const convertedProjects = response.items.map((item, index) =>
          convertToProject(item, index),
        );
        setAllProjects(convertedProjects);
      } catch (error) {
        console.error('프로젝트 목록 조회 실패:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  // 현재 페이지에 표시할 프로젝트 계산
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentProjects = allProjects.slice(startIndex, endIndex);
  const totalPages = Math.ceil(allProjects.length / ITEMS_PER_PAGE);

  // 디버깅용 로그
  console.log('Total projects:', allProjects.length);
  console.log('Total pages:', totalPages);
  console.log('Current page:', currentPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // 페이지 변경 시 스크롤을 상단으로 이동
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mb-12">
      <h2 className="text-2xl font-semibold text-moas-text mb-6 font-pretendard">
        지원 가능 프로젝트
      </h2>
      {isLoading ? (
        <ProjectListSkeleton />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-0">
            {currentProjects.map((project) => (
              <ProjectCard key={project.id} project={project} onBookmark={onBookmark} />
            ))}
          </div>

          {/* 페이지네이션 - 항상 표시 (디버깅용) */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
