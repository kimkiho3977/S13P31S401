export function ResultHeader({ totalCount, sortBy, onSortChange }: ResultHeaderProps) {
  return (
    <div className="flex items-end justify-between py-6 font-pretendard">
      <h2 className="text-xl font-semibold text-moas-text">
        검색 결과 <span className="text-moas-main">{totalCount}</span>건
      </h2>

      <div className="flex gap-4">
        <button
          onClick={() => onSortChange('latest')}
          className={`text-sm font-medium transition-colors ${
            sortBy === 'latest' ? 'text-moas-text' : 'text-moas-gray-5 hover:text-moas-text'
          }`}
        >
          최신순
        </button>
        <button
          onClick={() => onSortChange('popular')}
          className={`text-sm font-medium transition-colors ${
            sortBy === 'popular' ? 'text-moas-text' : 'text-moas-gray-5 hover:text-moas-text'
          }`}
        >
          인기순
        </button>
        <button
          onClick={() => onSortChange('deadline')}
          className={`text-sm font-medium transition-colors ${
            sortBy === 'deadline' ? 'text-moas-text' : 'text-moas-gray-5 hover:text-moas-text'
          }`}
        >
          마감임박순
        </button>
      </div>
    </div>
  );
}
