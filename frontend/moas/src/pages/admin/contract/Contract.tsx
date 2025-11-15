// src/pages/admin/contract/Contract.tsx
import { useState, useEffect } from 'react';
import { AllContracts } from './components/AllContracts';
import { SearchContracts } from './components/SearchContracts';
import { ContractStatistics } from './components/ContractStatistics';
import { getContractList } from '@/api/admin/contract';

type TabType = 'all' | 'search' | 'statistics';

export const Contract = () => {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [hasCancellationRequests, setHasCancellationRequests] = useState(false);

  useEffect(() => {
    checkCancellationRequests();
  }, []);

  const checkCancellationRequests = async () => {
    try {
      const data = await getContractList(1, 1, 'CANCELLATION_REQUESTED');
      setHasCancellationRequests(data.content.length > 0);
    } catch (err) {
      console.error('취소 요청 확인 실패:', err);
    }
  };

  const tabs = [
    { id: 'all' as TabType, label: '전체 계약' },
    { id: 'search' as TabType, label: '계약 검색' },
    { id: 'statistics' as TabType, label: '통계' },
  ];

  return (
    <div className="p-8 font-pretendard">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">계약 관리</h1>
        <p className="text-gray-600 mt-2">계약 정보를 조회하고 관리할 수 있습니다</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'all' && <AllContracts hasCancellationRequests={hasCancellationRequests} />}
      {activeTab === 'search' && <SearchContracts />}
      {activeTab === 'statistics' && <ContractStatistics />}
    </div>
  );
};
