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
import { ContractCard } from './components/ContractCard';
import type { Contract } from '@/types/contract';

// TODO: API 연동 시 제거할 더미 데이터
const DUMMY_CONTRACTS: Contract[] = [
  {
    contractId: 105,
    title: '알파 프로젝트 UI/UX 디자인 계약',
    description:
      '프로젝트 기간 동안 주 2회 오프라인 미팅이 필요하며, 최종 결과물은 Figma 파일로 전달합니다.',
    startAt: '2023-11-15T09:00:00Z',
    endAt: '2024-02-15T18:00:00Z',
    totalAmount: 5000000,
    status: 'ACCEPTED',
    createdAt: '2023-10-28T10:00:00Z',
    project: {
      projectId: 12,
      title: '알파 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 22,
      nickname: '개발자박',
    },
    nftInfo: {
      tokenId: '0x1234...cdef',
      mintTxHash: '0x123abc456def789012345678901234567890abcd',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xabc.../101',
    },
  },
  {
    contractId: 106,
    title: '베타 프로젝트 백엔드 개발 계약',
    description:
      'REST API 개발 및 데이터베이스 설계를 담당합니다. Spring Boot 사용 예정입니다.',
    startAt: '2023-12-01T09:00:00Z',
    endAt: '2024-03-01T18:00:00Z',
    totalAmount: 8000000,
    status: 'COMPLETED',
    createdAt: '2023-11-15T10:00:00Z',
    project: {
      projectId: 13,
      title: '베타 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 23,
      nickname: '백엔드김',
    },
    nftInfo: {
      tokenId: '0x5678...abcd',
      mintTxHash: '0x456def789abc012345678901234567890defab',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xdef.../102',
    },
  },
  {
    contractId: 107,
    title: '감마 프로젝트 일러스트 작업',
    description:
      '캐릭터 디자인 및 배경 일러스트 작업입니다. 총 20장의 일러스트가 필요합니다.',
    startAt: '2023-10-01T09:00:00Z',
    endAt: '2023-12-31T18:00:00Z',
    totalAmount: 6000000,
    status: 'SETTLED',
    createdAt: '2023-09-20T10:00:00Z',
    project: {
      projectId: 14,
      title: '감마 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 24,
      nickname: '일러스트이',
    },
  },
  {
    contractId: 108,
    title: '델타 프로젝트 영상 편집',
    description:
      '유튜브 컨텐츠 영상 편집 작업입니다. 주 2회 업로드 기준으로 총 24개의 영상을 제작합니다.',
    startAt: '2024-01-01T09:00:00Z',
    endAt: '2024-03-31T18:00:00Z',
    totalAmount: 7200000,
    status: 'ACCEPTED',
    createdAt: '2023-12-15T10:00:00Z',
    project: {
      projectId: 15,
      title: '델타 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 25,
      nickname: '편집자정',
    },
    nftInfo: {
      tokenId: '0x9abc...ef01',
      mintTxHash: '0x789abc012def345678901234567890ab1234cdef',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x789.../103',
    },
  },
  {
    contractId: 109,
    title: '입실론 프로젝트 웹 퍼블리싱',
    description:
      '반응형 웹사이트 퍼블리싱 작업입니다. HTML, CSS, JavaScript를 사용합니다.',
    startAt: '2023-11-20T09:00:00Z',
    endAt: '2024-01-20T18:00:00Z',
    totalAmount: 4500000,
    status: 'COMPLETED',
    createdAt: '2023-11-05T10:00:00Z',
    project: {
      projectId: 16,
      title: '입실론 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 26,
      nickname: '퍼블리셔강',
    },
  },
  {
    contractId: 110,
    title: '제타 프로젝트 사운드 디자인',
    description:
      '게임 배경음악 및 효과음 제작입니다. 총 30개의 사운드 파일이 필요합니다.',
    startAt: '2023-09-01T09:00:00Z',
    endAt: '2023-11-30T18:00:00Z',
    totalAmount: 9000000,
    status: 'SETTLED',
    createdAt: '2023-08-15T10:00:00Z',
    project: {
      projectId: 17,
      title: '제타 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 27,
      nickname: '사운드조',
    },
    nftInfo: {
      tokenId: '0xdef1...2345',
      mintTxHash: '0xabc123def456789012345678901234567890cdef',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xabc.../104',
    },
  },
];

export type ContractFilterType = 'all' | 'in-progress' | 'completed' | 'settled';

const ITEMS_PER_PAGE = 10;

function ContractList() {
  // 상태 관리
  const [activeFilter, setActiveFilter] = useState<ContractFilterType>('all');
  const [currentPage, setCurrentPage] = useState(1);

  // 필터링된 계약
  const filteredContracts = DUMMY_CONTRACTS.filter((contract) => {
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

        {/* 계약 카드 리스트 */}
        {paginatedContracts.length > 0 ? (
          <>
            <div className="space-y-4">
              {paginatedContracts.map((contract) => (
                <ContractCard key={contract.contractId} contract={contract} />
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
