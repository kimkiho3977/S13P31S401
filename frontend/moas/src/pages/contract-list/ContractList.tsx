/**
 * ContractList Page
 *
 * Description:
 * 리더가 자신의 계약을 관리하는 페이지
 * - 전체/진행중/완료/정산완료 필터링
 * - 페이지네이션
 */

import { useState } from 'react';
import { LeaderSidebar } from '../leader-project-list/components/LeaderSidebar';
import { Pagination } from '../leader-project-list/components/Pagination';
import { NFTCardSimple } from './components/NFTCardSimple';
import type { Contract } from '@/types/contract';

export type ContractFilterType = 'all' | 'in-progress' | 'completed' | 'settled';

const ITEMS_PER_PAGE = 12;

function ContractList() {
  // 상태 관리
  const [activeFilter, setActiveFilter] = useState<ContractFilterType>('all');
  const [currentPage, setCurrentPage] = useState(1);

  // TODO: API 연동 후 실제 계약 데이터를 가져와야 합니다
  const contracts: Contract[] = [];

  // 필터링된 계약
  const filteredContracts = contracts.filter((contract) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'in-progress') return contract.status === 'ACCEPTED';
    if (activeFilter === 'completed') return contract.status === 'COMPLETED';
    if (activeFilter === 'settled') return contract.status === 'SETTLED';
    return true;
  });

  // 페이지네이션
  const totalPages = Math.ceil(filteredContracts.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedContracts = filteredContracts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // 페이지 변경 핸들러
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 필터 변경 핸들러
  const handleFilterChange = (filter: string) => {
    // LeaderSidebar에서 오는 프로젝트 필터는 무시하고, 계약 필터만 처리
    if (filter === 'all' || filter === 'recruiting' || filter === 'closed') {
      return;
    }
    setActiveFilter(filter as ContractFilterType);
    setCurrentPage(1);
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* 좌측 사이드바 */}
      <LeaderSidebar
        activeFilter="all"
        onFilterChange={handleFilterChange}
        contractFilter={activeFilter}
        onContractFilterChange={setActiveFilter}
      />

      {/* 메인 콘텐츠 */}
      <main className="flex-1 px-16 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-moas-text">
            전체 계약
            <span className="ml-3 text-xl font-normal text-moas-gray-6">
              ({filteredContracts.length})
            </span>
          </h1>
        </div>

        {/* 계약 NFT 카드 그리드 */}
        {paginatedContracts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-3">
              {paginatedContracts.map((contract) => (
                <NFTCardSimple
                  key={contract.contractId}
                  contract={contract}
                  category="디자인"
                />
              ))}
            </div>

            {/* 페이지네이션 */}
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <p className="text-lg text-moas-gray-6">계약 내역이 없습니다.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default ContractList;
