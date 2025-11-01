// src/pages/project-post/components/ProjectCard.tsx
import { MapPin, Heart } from 'lucide-react';
import { Card } from '@/components/ui/card';

// 이미지 import
import thumbnail1 from '../../../assets/project-post/project-thumbnail-dummy/thumbnail1.png';
import thumbnail2 from '../../../assets/project-post/project-thumbnail-dummy/thumbnail2.png';
import defaultProfile from '../../../assets/header/default_profile/default_profile_1.png';
import effectImg from '../../../assets/project-post/effect.png';

// 카테고리 매핑
const MAIN_CATEGORIES: Record<number, string> = {
  1: '음악/공연',
  2: '사진/영상/미디어',
  3: '디자인',
  4: '기타',
};

const SUB_CATEGORIES: Record<number, string> = {
  1: 'React Native',
  2: 'Firebase',
  3: 'UI/UX',
  4: 'AI',
  5: 'Python',
  6: 'Next.js',
  7: '브랜딩',
  8: 'Figma',
  9: '일러스트',
  10: 'PPT',
  11: '스토리텔링',
  12: '데이터분석',
  13: 'Unity',
  14: 'C#',
  15: '픽셀아트',
  16: 'Instagram',
  17: '콘텐츠기획',
  18: '광고',
  19: '프리미어',
  20: '촬영',
  21: '편집',
  22: 'SQL',
  23: 'Tableau',
};

// 더미 썸네일 배열
const DUMMY_THUMBNAILS = [thumbnail1, thumbnail2];

interface Project {
  id: number;
  title: string;
  mainCategoryId: number;
  subCategoryIds: number[];
  price: number;
  startDate: string;
  endDate: string;
  isOnline: boolean;
  region: string;
  authorProfileImg: string;
  authorName: string;
  isBookmarked: boolean;
  thumbnail?: string;
}

interface ProjectCardProps {
  project: Project;
  onBookmark?: (id: number) => void;
}

export function ProjectCard({ project, onBookmark }: ProjectCardProps) {
  // API에서 받아올 thumbnail이 없으면 더미 이미지 사용
  const thumbnailSrc = project.thumbnail || DUMMY_THUMBNAILS[project.id % 2];

  // API에서 받아올 authorProfileImg이 없으면 기본 이미지 사용
  const profileImgSrc = project.authorProfileImg || defaultProfile;

  const mainCategory = MAIN_CATEGORIES[project.mainCategoryId] || '미분류';
  const subCategories = project.subCategoryIds.map((id) => SUB_CATEGORIES[id] || '기타');

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group border-none shaodw-none p-0">
      {/* 썸네일 헤더 */}
      <div className="relative">
        {/* 메인 이미지 */}
        <div className="relative h-48 rounded-t-lg overflow-hidden">
          <img src={thumbnailSrc} alt={project.title} className="w-full h-full object-cover" />
          {/* Effect 이미지 오버레이 */}
          <img
            src={effectImg}
            alt=""
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />

          {/* 대분류 키워드 - 왼쪽 위 */}
          <div className="absolute top-3 left-3">
            <span className="bg-black/50 backdrop-blur-sm text-white text-sm font-semibold px-3 py-1 rounded">
              {mainCategory}
            </span>
          </div>

          {/* 금액 - 오른쪽 아래 */}
          <div className="absolute bottom-3 right-3">
            <span className="bg-white/90 backdrop-blur-sm text-moas-text text-sm font-bold px-3 py-1 rounded">
              {project.price.toLocaleString()}원
            </span>
          </div>

          {/* 북마크(하트) 버튼 - 오른쪽 위 */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onBookmark?.(project.id);
            }}
            className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full p-2 hover:bg-white transition-colors"
          >
            <Heart
              className={`h-5 w-5 ${
                project.isBookmarked ? 'fill-red-500 text-red-500' : 'text-moas-gray-6'
              }`}
            />
          </button>
        </div>
      </div>

      {/* 콘텐츠 */}
      <div className="p-4 space-y-3">
        {/* 소분류 키워드 */}
        <div className="flex flex-wrap gap-2">
          {subCategories.map((tag, idx) => (
            <span key={idx} className="text-xs bg-moas-gray-2 text-moas-gray-7 px-2 py-1 rounded">
              {tag}
            </span>
          ))}
        </div>

        {/* 제목 */}
        <h3 className="text-base font-bold text-moas-text line-clamp-1 group-hover:text-moas-main transition-colors">
          {project.title}
        </h3>

        {/* 기간 */}
        <p className="text-sm text-moas-gray-6">
          {project.startDate} ~ {project.endDate}
        </p>

        {/* 하단 정보 */}
        <div className="flex items-center justify-between">
          {/* 왼쪽: 온라인 여부, 지역 */}
          <div className="flex items-center gap-2 text-sm text-moas-gray-6">
            <span className="text-xs bg-moas-gray-1 px-2 py-1 rounded">
              {project.isOnline ? '온라인' : '오프라인'}
            </span>
            {!project.isOnline && (
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                <span className="text-xs">{project.region}</span>
              </div>
            )}
          </div>

          {/* 오른쪽: 작성자 정보 */}
          <div className="flex items-center gap-2">
            <img
              src={profileImgSrc}
              alt={project.authorName}
              className="w-6 h-6 rounded-full object-cover"
            />
            <span className="text-xs text-moas-gray-7 font-medium">{project.authorName}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
