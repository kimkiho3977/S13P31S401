// src/pages/admin/settlement/components/AllSettlements.tsx
import { useState } from 'react';
import { SettlementList } from './SettlementList';
import { Pagination } from '../../components/Pagination';

// 목 데이터
const mockSettlements = Array.from({ length: 25 }, (_, i) => ({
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

export const AllSettlements = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const totalPages = Math.ceil(mockSettlements.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentSettlements = mockSettlements.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div>
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">전체 정산 내역</h3>
        <p className="text-sm text-gray-600">총 {mockSettlements.length}건</p>
      </div>

      <SettlementList settlements={currentSettlements} />

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
};
