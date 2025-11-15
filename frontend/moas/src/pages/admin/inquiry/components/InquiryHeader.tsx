// src/pages/admin/inquiry/components/InquiryHeader.tsx
import { useState } from 'react';
import { Search } from 'lucide-react';

type TabType = 'all' | 'pending' | 'answered';

interface InquiryHeaderProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onSearch: (keyword: string) => void;
  counts: {
    all: number;
    pending: number;
    answered: number;
  };
}

export const InquiryHeader = ({ activeTab, onTabChange, onSearch, counts }: InquiryHeaderProps) => {
  const [searchInput, setSearchInput] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchInput);
  };

  const tabs = [
    { id: 'all' as TabType, label: '전체', count: counts.all },
    { id: 'pending' as TabType, label: '답변 대기중', count: counts.pending },
    { id: 'answered' as TabType, label: '답변 완료', count: counts.answered },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
      {/* 탭 */}
      <div className="flex items-center gap-4 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* 검색창 */}
      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="제목 또는 내용으로 검색"
          className="w-full pl-4 pr-12 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-600 focus:outline-none"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-600 hover:text-blue-600"
        >
          <Search className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};
