// src/pages/admin/user/components/MemberListHeader.tsx
type RoleFilter = 'all' | 'LEADER' | 'ARTIST';
type SortType = 'createdAt' | 'penalty' | 'rating' | 'review';

interface MemberListHeaderProps {
  roleFilter: RoleFilter;
  sortType: SortType;
  onRoleFilterChange: (filter: RoleFilter) => void;
  onSortTypeChange: (sort: SortType) => void;
}

export const MemberListHeader = ({
  roleFilter,
  sortType,
  onRoleFilterChange,
  onSortTypeChange,
}: MemberListHeaderProps) => {
  const roleFilters = [
    { value: 'all' as RoleFilter, label: '전체' },
    { value: 'LEADER' as RoleFilter, label: '리더' },
    { value: 'ARTIST' as RoleFilter, label: '아티스트' },
  ];

  const sortOptions = [
    { value: 'createdAt' as SortType, label: '가입일자' },

    { value: 'rating' as SortType, label: '평가' },
    { value: 'review' as SortType, label: '리뷰' },
    { value: 'penalty' as SortType, label: '페널티' },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
      <div className="flex items-center justify-between">
        {/* 역할 필터 */}
        <div className="flex items-center gap-3">
          {roleFilters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => onRoleFilterChange(filter.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                roleFilter === filter.value
                  ? 'bg-gray-800 text-white'
                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* 정렬 옵션 */}
        <div className="flex items-center gap-2">
          {sortOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onSortTypeChange(option.value)}
              className={`px-4 py-2 rounded-3xl text-sm font-medium transition-colors ${
                sortType === option.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
