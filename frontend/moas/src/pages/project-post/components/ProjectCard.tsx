// src/pages/project-post/components/ProjectCard.tsx
import { Calendar, Users, Heart } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';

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

interface ProjectCardProps {
  project: Project;
  onLike?: (id: number) => void;
}

export function ProjectCard({ project, onLike }: ProjectCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group border-moas-gray-3">
      {/* 썸네일 헤더 */}
      <CardHeader className="p-0 relative">
        <div className="relative h-48 bg-gradient-to-br from-moas-main/20 to-moas-leader/20">
          {project.thumbnail ? (
            <img
              src={project.thumbnail}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-4xl font-bold text-moas-gray-4">{project.title.charAt(0)}</span>
            </div>
          )}

          {/* 좋아요 버튼 */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onLike?.(project.id);
            }}
            className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full p-2 hover:bg-white transition-colors"
          >
            <Heart
              className={`h-5 w-5 ${
                project.isLiked ? 'fill-moas-artist text-moas-artist' : 'text-moas-gray-6'
              }`}
            />
          </button>

          {/* 카테고리 뱃지 */}
          <div className="absolute bottom-3 left-3">
            <span className="bg-moas-navy text-white text-xs font-semibold px-3 py-1 rounded-full">
              {project.category}
            </span>
          </div>
        </div>
      </CardHeader>

      {/* 콘텐츠 */}
      <CardContent className="p-5 space-y-3">
        <h3 className="text-lg font-bold text-moas-text line-clamp-1 group-hover:text-moas-main transition-colors">
          {project.title}
        </h3>

        <p className="text-sm text-moas-gray-7 line-clamp-2 leading-relaxed">
          {project.description}
        </p>

        {/* 태그 */}
        <div className="flex flex-wrap gap-2">
          {project.tags.slice(0, 3).map((tag, idx) => (
            <span key={idx} className="text-xs bg-moas-gray-1 text-moas-gray-7 px-2 py-1 rounded">
              #{tag}
            </span>
          ))}
        </div>
      </CardContent>

      {/* 하단 정보 */}
      <CardFooter className="px-5 pb-5 pt-0">
        <div className="w-full flex items-center justify-between pt-3 border-t border-moas-gray-2">
          <div className="flex items-center gap-4 text-xs text-moas-gray-6">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>{project.deadline}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>
                {project.currentMembers}/{project.maxMembers}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 text-xs text-moas-gray-6">
            <Heart className="h-4 w-4" />
            <span>{project.likes}</span>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
