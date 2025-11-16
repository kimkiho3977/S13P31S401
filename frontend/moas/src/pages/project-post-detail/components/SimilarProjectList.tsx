// src/pages/project-post-detail/components/SimilarProjectList.tsx
import { useEffect, useRef, useState } from 'react';
import type { SimilarProjectItem } from '@/types/project';
import { SimilarProjectCard } from './SimilarProjectCard';
import { ProjectCardSkeleton } from '../../project-post/components/ProjectCardSkeleton';

interface SimilarProjectListProps {
  projects: SimilarProjectItem[];
  isLoading?: boolean;
  showViewAll?: boolean;
  onViewAllClick?: () => void;
  isViewAllMode?: boolean;
}

export function SimilarProjectList({
  projects,
  isLoading,
  showViewAll = false,
  onViewAllClick,
  isViewAllMode = false,
}: SimilarProjectListProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [duplicatedProjects, setDuplicatedProjects] = useState<SimilarProjectItem[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const [startScroll, setStartScroll] = useState(false);

  useEffect(() => {
    if (projects.length > 4 && !isViewAllMode) {
      // 4개 초과 시 무한 스크롤을 위해 프로젝트 2배 복제 (CSS animation 사용)
      setDuplicatedProjects([...projects, ...projects]);
    } else {
      setDuplicatedProjects(projects);
    }
  }, [projects, isViewAllMode]);

  // IntersectionObserver로 뷰포트 진입 감지
  useEffect(() => {
    if (isViewAllMode) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            // 슬라이드 업 애니메이션 후 스크롤 시작 (1초 후)
            setTimeout(() => {
              setStartScroll(true);
            }, 1000);
          }
        });
      },
      {
        threshold: 0.1, // 10%만 보여도 트리거
      },
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, [isViewAllMode]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, idx) => (
          <ProjectCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="py-20 text-center font-pretendard">
        <p className="text-moas-gray-6">유사한 프로젝트가 없습니다.</p>
      </div>
    );
  }

  // 전체보기 모드일 때는 그리드로 표시
  if (isViewAllMode) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {projects.map((project) => (
          <SimilarProjectCard key={project.projectId} project={project} />
        ))}
      </div>
    );
  }

  // 4개 이하일 때는 그리드로 표시
  if (projects.length <= 4) {
    return (
      <div
        ref={sectionRef}
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 transition-all duration-1000 ease-out ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
        }`}
      >
        {projects.map((project) => (
          <SimilarProjectCard key={project.projectId} project={project} />
        ))}
      </div>
    );
  }

  // 애니메이션 지속 시간 계산 (카드 개수에 따라 동적으로)
  const cardWidth = 280;
  const gap = 24;
  const totalWidth = (cardWidth + gap) * projects.length;
  const animationDuration = totalWidth / 25; // 속도 조절 (낮을수록 빠름)

  // 4개 초과일 때는 무한 슬라이드
  return (
    <div
      ref={sectionRef}
      className={`relative overflow-hidden w-full transition-all duration-1000 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
      }`}
    >
      <style>
        {`
          @keyframes scroll-left {
            0% {
              transform: translateX(0);
            }
            100% {
              transform: translateX(-${totalWidth}px);
            }
          }
          
          .animate-scroll {
            animation: scroll-left ${animationDuration}s linear infinite;
          }
          
          .animate-scroll:hover {
            animation-play-state: paused;
          }
        `}
      </style>
      <div
        className={`flex gap-6 ${startScroll ? 'animate-scroll' : ''}`}
        style={{
          width: 'fit-content',
        }}
      >
        {duplicatedProjects.map((project, index) => (
          <SimilarProjectCard key={`${project.projectId}-${index}`} project={project} />
        ))}
      </div>
    </div>
  );
}
