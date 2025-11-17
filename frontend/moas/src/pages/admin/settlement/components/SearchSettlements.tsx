// src/pages/admin/settlement/components/SearchSettlements.tsx
import { useState } from 'react';
import { Search } from 'lucide-react';
import { SettlementList } from './SettlementList';
import { Pagination } from '../../components/Pagination';

type SearchType = 'LEADER' | 'ARTIST' | 'PROJECT' | 'CONTRACT';

// 목 데이터
const mockSettlements = Array.from({ length: 5 }, (_, i) => ({
  id: i + 1,
  amount: Math.floor(Math.random() * 1000000) + 100000,
  date: new Date(2025, 0, Math.floor(Math.random() * 30) + 1).toISOString(),
  contractId: 1000 + i,
  leaderProfile: {
    id: i + 1,
    nickname: `리더${i + 1}`,
    profileUrl: null,
  },
  artistProfile: {
    id: i + 100,
    nickname: `아티스트${i + 1}`,
    profileUrl: null,
  },
}));

export const SearchSettlements = () => {
  const [searchType, setSearchType] = useState<SearchType>('LEADER');
  const [keyword, setKeyword] = useState('');
  const [settlements, setSettlements] = useState<typeof mockSettlements>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const handleSearch = () => {
    if (!keyword.trim()) {
      alert('검색어를 입력해주세요.');
      return;
    }

    setSettlements(mockSettlements);
    setHasSearched(true);
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(settlements.length / 10);

  return (
    <div>
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">정산 내역 검색</h3>

        <div className="mb-4">
          <label className="block text-sm font-semibold text-gray-700 mb-2">검색 유형</label>
          <div className="flex items-center gap-4">
            {[
              { value: 'LEADER' as SearchType, label: '리더 검색' },
              { value: 'ARTIST' as SearchType, label: '아티스트 검색' },
              { value: 'PROJECT' as SearchType, label: '프로젝트 검색' },
              { value: 'CONTRACT' as SearchType, label: '계약서 검색' },
            ].map((option) => (
              <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="searchType"
                  value={option.value}
                  checked={searchType === option.value}
                  onChange={(e) => setSearchType(e.target.value as SearchType)}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm text-gray-700">{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="검색어를 입력하세요"
            className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:outline-none"
          />
          <button
            onClick={handleSearch}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Search className="w-5 h-5" />
            검색
          </button>
        </div>
      </div>

      {hasSearched && (
        <>
          {settlements.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-20 text-center">
              <p className="text-gray-600">검색 결과가 없습니다.</p>
            </div>
          ) : (
            <>
              <SettlementList settlements={settlements} />
              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};
