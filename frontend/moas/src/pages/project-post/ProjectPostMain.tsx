// src/pages/project-post/ProjectPostMain.tsx
import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SearchSection } from './components/SearchSection';
import { FilterButtons } from './components/FilterButtons';
import { ResultHeader } from './components/ResultHeader';
import { ProjectList } from './components';
import { AvailableProjectsSection } from './components/AvailableProjectsSection';
import { ProjectListSkeleton } from './components/ProjectCardSkeleton';
import BookmarkConfirmationModal from './components/BookmarkConfirmationModal';
import { getProjects } from '@/api/project';
import { addBookmark, removeBookmark } from '@/api/bookmark';
import {
  isProjectBookmarked,
  addBookmarkToStorage,
  removeBookmarkFromStorage,
} from '@/pages/project-post/bookmarkUtils';
import type { Project, ProjectItem } from '@/types/project';

export type SortOption = 'latest' | 'popular' | 'deadline' | 'postDate' | 'startDate' | 'reward';

function convertToProject(item: ProjectItem): Project {
  return {
    ...item,
    mainCategoryId: item.positions[0]?.categoryId || 0,
    subCategoryIds: item.positions.map((p) => p.positionId),
    price: item.totalBudget,
    startDate:
      typeof item.startAt === 'number'
        ? new Date(item.startAt * 1000).toISOString().split('T')[0]
        : item.startAt,
    endDate:
      typeof item.endAt === 'number'
        ? new Date(item.endAt * 1000).toISOString().split('T')[0]
        : item.endAt,
    region: item.province,
    authorProfileImg: '',
    authorName: '',
    isBookmarked: item.bookmarked,
    thumbnail: item.thumbnailUrl || '',
    categoryName: item.positions[0]?.categoryName,
    positionName: item.positions[0]?.positionName,
    // 리더 정보 추가
    leaderNickname: item.leaderNickname,
    leaderProfileImageUrl: item.leaderProfileImageUrl,
  };
}

function ProjectPostMain() {
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy] = useState<SortOption>('latest');
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [hasSearched, setHasSearched] = useState(false);

  // 북마크 모달 상태
  const [showBookmarkModal, setShowBookmarkModal] = useState(false);
  const [bookmarkAction, setBookmarkAction] = useState<'add' | 'remove'>('add');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  const handleKeywordToggle = (keyword: string) => {
    setSelectedKeywords((prev) =>
      prev.includes(keyword) ? prev.filter((k) => k !== keyword) : [...prev, keyword],
    );
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setHasSearched(true);
    try {
      const [response] = await Promise.all([
        getProjects({
          q: searchQuery,
          page: 1,
          size: 20,
          sort: 'created',
        }),
        new Promise((resolve) => setTimeout(resolve, 1000)),
      ]);
      setProjects(response.items.map(convertToProject));
      setTotalCount(response.total);
    } catch (error) {
      console.error('검색 실패:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedKeywords([]);
    setSearchQuery('');
    setProjects([]);
    setTotalCount(0);
    setHasSearched(false);
  };

  const handleBookmark = (id: number) => {
    const isBookmarked = isProjectBookmarked(id);
    setSelectedProjectId(id);
    setBookmarkAction(isBookmarked ? 'remove' : 'add');
    setShowBookmarkModal(true);
  };

  const handleConfirmBookmark = async () => {
    if (selectedProjectId === null) return;

    try {
      if (bookmarkAction === 'add') {
        await addBookmark(selectedProjectId);
        addBookmarkToStorage(selectedProjectId);
        console.log('북마크 등록 완료:', selectedProjectId);
      } else {
        await removeBookmark(selectedProjectId);
        removeBookmarkFromStorage(selectedProjectId);
        console.log('북마크 해제 완료:', selectedProjectId);
      }

      // 커스텀 이벤트 발생으로 다른 컴포넌트에 알림
      window.dispatchEvent(new Event('bookmarkUpdate'));

      setShowBookmarkModal(false);
      setSelectedProjectId(null);
    } catch (error) {
      console.error('북마크 처리 실패:', error);
      alert('북마크 처리에 실패했습니다. 다시 시도해주세요.');
      setShowBookmarkModal(false);
      setSelectedProjectId(null);
    }
  };

  const handleCancelBookmark = () => {
    setShowBookmarkModal(false);
    setSelectedProjectId(null);
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && searchQuery.trim()) {
        handleSearch();
      }
    };
    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [searchQuery]);

  return (
    <div className="min-h-screen">
      <PageHeader
        title="프로젝트 찾기"
        description="관심 있는 프로젝트를 살펴보고 지원까지 이어가 보세요"
      />
      <div className="mt-6"></div>
      <SearchSection
        selectedKeywords={selectedKeywords}
        onKeywordToggle={handleKeywordToggle}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <div className="mt-4">
        <FilterButtons onSearch={handleSearch} onReset={handleReset} />
      </div>

      {/* 검색 결과 섹션 - 검색했을 때만 표시 */}
      {hasSearched && (
        <div className="mt-4 mb-12">
          <ResultHeader totalCount={totalCount} sortBy={sortBy} />
          {isLoading ? (
            <ProjectListSkeleton />
          ) : (
            <ProjectList projects={projects} onBookmark={handleBookmark} />
          )}
        </div>
      )}

      {/* 지원 가능한 프로젝트 섹션 - 항상 표시 */}
      <div className={hasSearched ? 'mt-0' : 'mt-4'}>
        <AvailableProjectsSection onBookmark={handleBookmark} />
      </div>

      {/* 북마크 확인 모달 */}
      <BookmarkConfirmationModal
        isOpen={showBookmarkModal}
        onConfirm={handleConfirmBookmark}
        onCancel={handleCancelBookmark}
        type={bookmarkAction}
      />
    </div>
  );
}

export default ProjectPostMain;
