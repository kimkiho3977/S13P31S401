// src/pages/admin/inquiry/Inquiry.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminInquiryList, searchAdminInquiries } from '@/api/admin/inquiry';
import type { AdminInquiryListItem } from '@/api/admin/inquiry';
import { InquiryHeader } from './components/InquiryHeader';
import { InquiryList } from './components/InquiryList';
import { Loader2 } from 'lucide-react';

type TabType = 'all' | 'pending' | 'answered';

export const Inquiry = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [allInquiries, setAllInquiries] = useState<AdminInquiryListItem[]>([]);
  const [filteredInquiries, setFilteredInquiries] = useState<AdminInquiryListItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    loadInquiries();
  }, []);

  useEffect(() => {
    filterInquiries();
  }, [activeTab, allInquiries, currentPage]);

  const loadInquiries = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getAdminInquiryList(0, 100);
      setAllInquiries(data.inquiries);
    } catch (err) {
      setError('문의 목록을 불러오는데 실패했습니다.');
      console.error('문의 목록 로드 실패:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (keyword: string) => {
    if (!keyword.trim()) {
      setSearchKeyword('');
      loadInquiries();
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      setSearchKeyword(keyword);
      const data = await searchAdminInquiries(keyword, 0, 100);
      setAllInquiries(data.inquiries);
      setCurrentPage(1);
    } catch (err) {
      setError('검색에 실패했습니다.');
      console.error('검색 실패:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filterInquiries = () => {
    let filtered = [...allInquiries];

    if (activeTab === 'pending') {
      filtered = filtered.filter((inquiry) => inquiry.status === 'PENDING');
    } else if (activeTab === 'answered') {
      filtered = filtered.filter((inquiry) => inquiry.status === 'ANSWERED');
    }

    setFilteredInquiries(filtered);
  };

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const handleInquiryClick = (inquiryId: number) => {
    navigate(`/admin/inquiry/${inquiryId}`);
  };

  // 페이지네이션
  const totalPages = Math.ceil(filteredInquiries.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentInquiries = filteredInquiries.slice(startIndex, endIndex);

  const getCounts = () => {
    return {
      all: allInquiries.length,
      pending: allInquiries.filter((i) => i.status === 'PENDING').length,
      answered: allInquiries.filter((i) => i.status === 'ANSWERED').length,
    };
  };

  return (
    <div className="p-8 font-pretendard">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">이용 문의</h1>
        <p className="text-gray-600 mt-2">사용자 문의를 확인하고 답변할 수 있습니다</p>
      </div>

      <InquiryHeader
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onSearch={handleSearch}
        counts={getCounts()}
      />

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-gray-600">문의 목록을 불러오는 중...</p>
          </div>
        </div>
      ) : error ? (
        <div className="flex items-center justify-center py-20">
          <p className="text-red-500">{error}</p>
        </div>
      ) : (
        <InquiryList
          inquiries={currentInquiries}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          onInquiryClick={handleInquiryClick}
        />
      )}
    </div>
  );
};
