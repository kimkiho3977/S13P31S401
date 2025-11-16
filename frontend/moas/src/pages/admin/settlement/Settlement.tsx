// src/pages/admin/settlement/Settlement.tsx
import { useState } from 'react';
import { FeeManagement } from './components/FeeManagement';
import { SettlementHistory } from './components/SettlementHistory';

type TabType = 'fee' | 'history';

export const Settlement = () => {
  const [activeTab, setActiveTab] = useState<TabType>('fee');

  const tabs = [
    { id: 'fee' as TabType, label: '수수료 관리' },
    { id: 'history' as TabType, label: '정산 내역' },
  ];

  return (
    <div className="p-8 font-pretendard">
      {/* <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">정산 관리</h1>
        <p className="text-gray-600 mt-2">수수료 정책 및 정산 내역을 관리할 수 있습니다</p>
      </div> */}

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-moas-navy2 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'fee' && <FeeManagement />}
      {activeTab === 'history' && <SettlementHistory />}
    </div>
  );
};
