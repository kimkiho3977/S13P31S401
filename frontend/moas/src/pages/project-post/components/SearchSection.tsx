// src/pages/project-post/components/SearchSection.tsx
import { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Search, ChevronDown } from 'lucide-react';
import { FilterModal } from '@/components/common/FilterModal';

const CATEGORIES = ['전체', '음악 / 공연', '사진 / 영상 / 미디어', '디자인', '기타'];

const FILTER_OPTIONS = {
  position: ['프론트엔드', '백엔드', '디자이너', '기획자', '마케터'],
  skills: ['1', '2', '3', '4', '5', '6'],
  additonal1: ['1', '2', '3', '4'],
} as const;

type FilterType = keyof typeof FILTER_OPTIONS;

interface SearchSectionProps {
  selectedKeywords: string[];
  onKeywordToggle: (keyword: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

//오류일단 무시 - api 구현 후 해결
export function SearchSection({
  // selectedKeywords,
  // onKeywordToggle,
  searchQuery,
  onSearchChange,
}: SearchSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [openModal, setOpenModal] = useState<FilterType | null>(null);
  const [selectedFilters, setSelectedFilters] = useState<Record<FilterType, string[]>>({
    position: [],
    skills: [],
    additonal1: [],
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const [underlineStyle, setUnderlineStyle] = useState({ left: 0, width: 0 });

  // 선택된 카테고인 밑줄 위치 및 너비 계산
  // 밑줄 위치 계산 useEffect 내부
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const selectedButton = Array.from(container.children).find(
      (child) => (child as HTMLElement).textContent === selectedCategory,
    ) as HTMLElement;

    if (selectedButton) {
      const fullWidth = selectedButton.offsetWidth;
      const underlineWidth = fullWidth * 0.75;
      const left = selectedButton.offsetLeft + fullWidth * 0.125; // 중앙 정렬
      setUnderlineStyle({ left, width: underlineWidth });
    }
  }, [selectedCategory]);

  const handleFilterToggle = (filterType: FilterType, value: string) => {
    setSelectedFilters((prev) => ({
      ...prev,
      [filterType]: prev[filterType].includes(value)
        ? prev[filterType].filter((item) => item !== value)
        : [...prev[filterType], value],
    }));
  };

  const handleModalClose = () => setOpenModal(null);
  const handleModalApply = () => setOpenModal(null);
  const isFilterActive = (filterType: FilterType) => selectedFilters[filterType].length > 0;

  return (
    <div className="w-full font-pretendard space-y-5">
      {/* 카테고리 탭 */}
      <div className="space-y-4">
        <div className="relative">
          <div className="flex items-center gap-8" ref={containerRef}>
            {CATEGORIES.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className="relative pb-2 text-xl font-semibold text-moas-gray-5 hover:text-moas-gray-7 transition-colors"
              >
                <span className={selectedCategory === category ? 'text-moas-text' : ''}>
                  {category}
                </span>
              </button>
            ))}
          </div>

          {/* 밑줄 */}
          <div
            className="absolute bottom-0 h-1 bg-moas-main transition-all duration-300 ease-in-out"
            style={{ left: underlineStyle.left, width: underlineStyle.width }}
          />
        </div>
      </div>

      {/* 필터 버튼들 */}
      <div className="flex items-center gap-3">
        {(['position', 'skills', 'additonal1'] as FilterType[]).map((filter) => (
          <button
            key={filter}
            onClick={() => setOpenModal(filter)}
            className={`px-2 py-1.5 rounded-lg border transition-all flex items-center gap-2 ${
              isFilterActive(filter) || openModal === filter
                ? 'border-moas-main text-moas-text bg-moas-main/5'
                : 'border-moas-gray-3 text-moas-gray-7 hover:border-moas-gray-4'
            }`}
          >
            <span className="font-medium">
              {filter === 'position' ? '포지션' : filter === 'skills' ? '지역' : '추가1'}
            </span>
            <ChevronDown className="w-4 h-4" />
          </button>
        ))}
      </div>

      {/* 검색창 */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-moas-gray-5 font-medium" />
        <Input
          type="text"
          placeholder="프로젝트 제목, 키워드로 검색하세요"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-12 h-12 text-xl placeholder:text-base placeholder:text-moas-gray-5 rounded-xl"
        />
      </div>

      {/* 필터 모달 */}
      {openModal && (
        <FilterModal
          title={openModal === 'position' ? '포지션' : openModal === 'skills' ? '지역' : '추가1'}
          options={FILTER_OPTIONS[openModal]}
          selectedOptions={selectedFilters[openModal]}
          onToggle={(value) => handleFilterToggle(openModal, value)}
          onClose={handleModalClose}
          onApply={handleModalApply}
        />
      )}
    </div>
  );
}
