// pages/project-post-detail/components/ProjectPostDetailBottom.tsx
import { ProjectPostInfo } from './ProjectPostInfo';
import { ProjectPostApply } from './ProjectPostApply';
import type { ProjectItem } from '@/types/project';

interface RecruitArtist {
  role: string;
  count: number;
}

interface ProjectBottomProps {
  project: ProjectItem; // ProjectItem 타입으로 변경
  // 추가 필드 (ProjectItem에 없는 경우)
  description?: string;
  recruitArtists?: RecruitArtist[];
}

export function ProjectPostDetailBottom({
  project,
  description,
  recruitArtists,
}: ProjectBottomProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 좌측: 프로젝트 소개 (2/3 width) */}
      <div className="lg:col-span-2">
        <ProjectPostInfo
          description={description || project.summary || '프로젝트 설명이 없습니다.'}
          recruitArtists={
            recruitArtists ||
            project.positions.map((p) => ({
              role: p.positionName,
              count: 1, // 기본값
            }))
          }
        />
      </div>

      {/* 우측: 프로젝트 지원 (1/3 width) */}
      <div className="lg:col-span-1">
        <ProjectPostApply project={project} />
      </div>
    </div>
  );
}
