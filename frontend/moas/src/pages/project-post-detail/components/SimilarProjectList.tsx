// src/pages/project-post-detail/components/SimilarProjectList.tsx
import { useEffect, useRef, useState } from 'react';
import type { SimilarProjectItem } from '@/types/project';
import { SimilarProjectCard } from './SimilarProjectCard';
import { ProjectCardSkeleton } from '../../project-post/components/ProjectCardSkeleton';

interface SimilarProjectListProps {
  projects: SimilarProjectItem[];
  isLoading?: boolean;
}

export function SimilarProjectList({ projects, isLoading }: SimilarProjectListProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [duplicatedProjects, setDuplicatedProjects] = useState<SimilarProjectItem[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const [startScroll, setStartScroll] = useState(false);

  useEffect(() => {
    if (projects.length > 4) {
      // 4개 초과 시 무한 스크롤을 위해 프로젝트 3배 복제
      setDuplicatedProjects([...projects, ...projects, ...projects]);
    } else {
      setDuplicatedProjects(projects);
    }
  }, [projects]);

  // IntersectionObserver로 뷰포트 진입 감지
  useEffect(() => {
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
  }, []);

  // 무한 스크롤 애니메이션
  useEffect(() => {
    if (projects.length <= 4 || !scrollContainerRef.current || !startScroll) return;

    const container = scrollContainerRef.current;
    const cardWidth = 280; // 카드 너비
    const gap = 24; // gap-6 = 24px
    const totalWidth = (cardWidth + gap) * projects.length;

    let scrollPosition = totalWidth; // 중간 세트에서 시작
    container.scrollLeft = scrollPosition;

    const scroll = () => {
      scrollPosition += 0.5; // 스크롤 속도

      if (scrollPosition <= 0) {
        // 첫 번째 세트 시작에 도달하면 두 번째 세트 시작으로 점프
        scrollPosition = totalWidth;
      } else if (scrollPosition >= totalWidth * 2) {
        // 세 번째 세트 끝에 도달하면 두 번째 세트 시작으로 점프
        scrollPosition = totalWidth;
      }

      container.scrollLeft = scrollPosition;
    };

    const intervalId = setInterval(scroll, 20); // 약 50fps

    return () => clearInterval(intervalId);
  }, [projects.length, startScroll]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, idx) => (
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

  // 4개 초과일 때는 무한 슬라이드
  return (
    <div
      ref={sectionRef}
      className={`relative overflow-hidden w-full transition-all duration-1000 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'
      }`}
    >
      <div
        ref={scrollContainerRef}
        className="flex gap-6 overflow-x-hidden"
        style={{
          scrollBehavior: 'auto',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {duplicatedProjects.map((project, index) => (
          <SimilarProjectCard key={`${project.projectId}-${index}`} project={project} />
        ))}
      </div>
    </div>
  );
}
