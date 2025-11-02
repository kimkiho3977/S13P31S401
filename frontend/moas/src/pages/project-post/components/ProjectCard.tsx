// src/pages/project-post/components/ProjectCard.tsx
import { MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';

// 이미지 import
import thumbnail1 from '../../../assets/project-post/project-thumbnail-dummy/thumbnail1.png';
import thumbnail2 from '../../../assets/project-post/project-thumbnail-dummy/thumbnail2.png';
import defaultProfile from '../../../assets/header/default_profile/default_profile_1.png';
import effectImg from '../../../assets/project-post/effect.png';
import bookmarkOn from '../../../assets/project-post/bookmarkOn.png';
import bookmarkOff from '../../../assets/project-post/bookmarkOff.png';

// 카테고리 매핑
const MAIN_CATEGORIES: Record<number, string> = {
  1: '음악/공연',
  2: '사진/영상/미디어',
  3: '디자인',
  4: '기타',
};

const SUB_CATEGORIES: Record<number, string> = {
  1: '댄서',
  2: '뮤지션',
  3: 'DJ',
  4: '가수',
  5: '기타',
  6: '포토그래퍼',
  7: '영상 감독',
  8: '크리에이터',
  9: '배우',
  10: '모델',
  11: '일러스트레이터',
  12: '그래픽 디자이너',
  13: '그래피티 디자이너',
  14: '타투이스트',
  15: '3D 아티스트',
  16: '모션그래픽 디자이너',
  17: '기타',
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
  const navigate = useNavigate();

  // API에서 받아올 thumbnail이 없으면 더미 이미지 사용
  const thumbnailSrc = project.thumbnail || DUMMY_THUMBNAILS[project.id % 2];

  // API에서 받아올 authorProfileImg이 없으면 기본 이미지 사용
  const profileImgSrc = project.authorProfileImg || defaultProfile;

  const mainCategory = MAIN_CATEGORIES[project.mainCategoryId] || '미분류';
  const subCategories = project.subCategoryIds.map((id) => SUB_CATEGORIES[id] || '기타');

  const handleCardClick = () => {
    navigate(`/project-post/${project.id}`);
  };

  return (
    <Card
      className="overflow-hidden cursor-pointer group p-0 font-pretendard transition-all duration-300 ease-out hover:-translate-y-1"
      onClick={handleCardClick}
    >
      {/* 썸네일 헤더 */}
      <div className="relative">
        {/* 메인 이미지 */}
        <div className="relative h-48 overflow-hidden" style={{ borderRadius: '8px 8px 0 0' }}>
          <img src={thumbnailSrc} alt={project.title} className="w-full h-full object-cover" />
          {/* Effect 이미지 오버레이 */}
          <img
            src={effectImg}
            alt=""
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />

          {/* 대분류 키워드 - 왼쪽 위 */}
          <div className="absolute top-3 left-3">
            <span
              className="bg-black/50 backdrop-blur-sm text-white text-sm font-semibold px-3 py-1"
              style={{ borderRadius: '4px' }}
            >
              {mainCategory}
            </span>
          </div>

          {/* 금액 - 오른쪽 아래 */}
          <div className="absolute bottom-3 right-3">
            <span className="text-white text-xl font-bold">{project.price.toLocaleString()}원</span>
          </div>

          {/* 북마크 버튼 - 오른쪽 위 */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onBookmark?.(project.id);
            }}
            className="absolute top-0 right-3"
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
            }}
          >
            <img
              src={project.isBookmarked ? bookmarkOn : bookmarkOff}
              alt="bookmark"
              className="w-6 h-8"
            />
          </button>
        </div>
      </div>

      {/* 콘텐츠 */}
      <div className="px-2 pt-0 pb-2 space-y-3">
        {/* 소분류 키워드 */}
        <div className="flex flex-wrap gap-2">
          {subCategories.map((tag, idx) => (
            <span
              key={idx}
              className="text-xs bg-moas-gray-2 text-moas-gray-7 px-2 py-1"
              style={{ borderRadius: '4px' }}
            >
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
            <span className="text-xs bg-moas-gray-1 px-2 py-1" style={{ borderRadius: '4px' }}>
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
              className="w-6 h-6 object-cover"
              style={{ borderRadius: '9999px' }}
            />
            <span className="text-xs text-moas-gray-7 font-medium">{project.authorName}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
