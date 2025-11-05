// src/pages/project-post/components/ProjectList.tsx
import type { Project } from '@/types/project';

import { ProjectCard } from './ProjectCard';

interface ProjectListProps {
  projects: Project[];
  onBookmark?: (id: number) => void;
}

export default function ProjectList({ projects, onBookmark }: ProjectListProps) {
  if (projects.length === 0) {
    return (
      <div className="py-20 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold text-moas-gray-7 mb-2">검색 결과가 없습니다</h3>
        <p className="text-moas-gray-6">다른 키워드로 검색하거나 필터를 조정해보세요</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-6 py-0">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} onBookmark={onBookmark} />
      ))}
    </div>
  );
}
