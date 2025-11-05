// pages/project-post-detail/components/ProjectPostDetailBottom.tsx
import { ProjectPostInfo } from './ProjectPostInfo';
import { ProjectPostApply } from './ProjectPostApply';

interface RecruitArtist {
  role: string;
  count: number;
}

interface ProjectBottomProps {
  project: {
    description: string;
    recruitArtists: RecruitArtist[];
    startDate: string;
    endDate: string;
    price: number;
    location: string;
    isOnline: boolean;
  };
  onApply: () => void;
}

export function ProjectPostDetailBottom({ project, onApply }: ProjectBottomProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 좌측: 프로젝트 소개 (2/3 width) */}
      <div className="lg:col-span-2">
        <ProjectPostInfo
          description={project.description}
          recruitArtists={project.recruitArtists}
        />
      </div>

      {/* 우측: 프로젝트 지원 (1/3 width) */}
      <div className="lg:col-span-1">
        <ProjectPostApply
          startDate={project.startDate}
          endDate={project.endDate}
          price={project.price}
          location={project.location}
          isOnline={project.isOnline}
          onApply={onApply}
        />
      </div>
    </div>
  );
}
