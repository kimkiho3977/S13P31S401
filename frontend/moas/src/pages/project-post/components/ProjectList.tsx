// src/pages/project-post/components/ProjectList.tsx
import { ProjectCard } from './ProjectCard';

interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  tags: string[];
  deadline: string;
  currentMembers: number;
  maxMembers: number;
  likes: number;
  isLiked: boolean;
  thumbnail?: string;
}

interface ProjectListProps {
  projects: Project[];
  onLike?: (id: number) => void;
}

export function ProjectList({ projects, onLike }: ProjectListProps) {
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
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-0">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} onLike={onLike} />
      ))}
    </div>
  );
}
