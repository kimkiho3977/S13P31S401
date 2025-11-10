// src/pages/artist-project-list/ArtistProjectList.tsx

import { useState, useEffect } from 'react';
import { ProjectListCard } from './components/ProjectListCard';
import { ArtistSidebar } from './components/ArtistSidebar';
import { Pagination } from './components/Pagination';
import { FilterButton } from './components/FilterButton';
import type { Section, ApplicationStatus, ContractStatus, ApplicationProject } from './types';
import { APPLICATION_FILTERS, CONTRACT_FILTERS } from './types';
import { PageHeader } from '../../components/layout/PageHeader';
import { getMyApplications, cancelApplication } from '@/api/apply';

const DUMMY_CONTRACTS = [
  {
    id: 101,
    title: '여름 페스티벌 공연',
    summary: '대규모 여름 페스티벌에서의 공연 계약입니다.',
    categories: ['음악/공연'],
    date: '2025.07.15 - 2025.07.20',
    location: '부산광역시 해운대구',
    budget: '5,000,000원',
    status: 'ongoing' as ContractStatus,
    applicants: 0,
  },
  {
    id: 102,
    title: '기업 홍보 영상 제작',
    summary: '기업 홍보를 위한 영상 제작 계약',
    categories: ['사진/영상/미디어'],
    date: '2025.05.01 - 2025.05.30',
    location: '서울특별시 강남구',
    budget: '8,000,000원',
    status: 'pending' as ContractStatus,
    applicants: 0,
  },
];

const ITEMS_PER_PAGE = 10;

// ⭐ 상태별 카운트 인터페이스
interface StatusCounts {
  all: number;
  PENDING?: number;
  OFFERED?: number;
  REJECTED?: number;
  ongoing?: number;
  pending?: number;
  settled?: number;
}

function ArtistProjectList() {
  const [activeSection, setActiveSection] = useState<Section>('applications');
  const [applicationFilter, setApplicationFilter] = useState<ApplicationStatus>('all');
  const [contractFilter, setContractFilter] = useState<ContractStatus | 'all'>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [applications, setApplications] = useState<ApplicationProject[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // ⭐ 상태별 개수 저장
  const [applicationCounts, setApplicationCounts] = useState<StatusCounts>({ all: 0 });
  const [contractCounts, setContractCounts] = useState<StatusCounts>({ all: 0 });

  const [contracts] = useState(DUMMY_CONTRACTS);

  useEffect(() => {
    if (activeSection === 'applications') {
      fetchApplications();
      fetchApplicationCounts();
    } else {
      calculateContractCounts();
    }
  }, [activeSection, applicationFilter, currentPage]);

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      const response = await getMyApplications({
        status: applicationFilter,
        page: currentPage - 1,
        size: ITEMS_PER_PAGE,
      });

      setApplications(response.applications);
      setTotalPages(response.pageInfo.totalPages);
    } catch (error) {
      console.error('지원 현황 조회 실패:', error);
      alert('지원 현황을 불러오는데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  // ⭐ 지원 현황 상태별 개수 조회
  const fetchApplicationCounts = async () => {
    try {
      const counts: StatusCounts = { all: 0 };

      // 각 상태별로 API 호출해서 개수 확인
      const statuses: ApplicationStatus[] = ['PENDING', 'OFFERED', 'REJECTED'];

      for (const status of statuses) {
        const response = await getMyApplications({
          status: status,
          page: 0,
          size: 1, // 개수만 확인하면 되므로 1개만 요청
        });
        counts[status] = response.pageInfo.totalElements;
        counts.all += response.pageInfo.totalElements;
      }

      setApplicationCounts(counts);
    } catch (error) {
      console.error('지원 현황 카운트 조회 실패:', error);
    }
  };

  // ⭐ 계약 현황 상태별 개수 계산 (더미 데이터)
  const calculateContractCounts = () => {
    const counts: StatusCounts = {
      all: contracts.length,
      ongoing: contracts.filter((c) => c.status === 'ongoing').length,
      pending: contracts.filter((c) => c.status === 'pending').length,
      settled: contracts.filter((c) => c.status === 'settled').length,
    };
    setContractCounts(counts);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSectionChange = (section: Section) => {
    setActiveSection(section);
    setCurrentPage(1);
    if (section === 'applications') {
      setApplicationFilter('all');
    } else {
      setContractFilter('all');
    }
  };

  const handleFilterChange = (filter: ApplicationStatus | ContractStatus | 'all') => {
    if (activeSection === 'applications') {
      setApplicationFilter(filter as ApplicationStatus);
    } else {
      setContractFilter(filter as ContractStatus | 'all');
    }
    setCurrentPage(1);
  };

  const handleCancelApplication = async (applicationId: number) => {
    if (!confirm('정말 지원을 취소하시겠습니까?')) {
      return;
    }

    try {
      await cancelApplication(applicationId);
      alert('지원이 취소되었습니다.');
      fetchApplications();
      fetchApplicationCounts(); // 카운트도 다시 조회
    } catch (error) {
      console.error('지원 취소 실패:', error);
      alert('지원 취소에 실패했습니다.');
    }
  };

  const currentFilters = activeSection === 'applications' ? APPLICATION_FILTERS : CONTRACT_FILTERS;
  const currentFilter = activeSection === 'applications' ? applicationFilter : contractFilter;
  const currentCounts = activeSection === 'applications' ? applicationCounts : contractCounts;

  const filteredContracts = contracts.filter((contract) => {
    if (contractFilter === 'all') return true;
    return contract.status === contractFilter;
  });

  return (
    <div className="min-h-screen bg-white">
      <header className="w-full py-0 px-0">
        <PageHeader
          title="내 프로젝트"
          description="지원한 프로젝트와 체결된 계약 현황을 확인해보세요."
        />
      </header>

      <div className="flex px-0">
        <ArtistSidebar activeSection={activeSection} onSectionChange={handleSectionChange} />

        <main className="flex-1 py-4 pl-4">
          {/* ⭐ 필터 버튼 영역 - 카운트와 비활성화 추가 */}
          <div className="mb-4 flex gap-2">
            {currentFilters.map((filter) => {
              const count = currentCounts[filter.value] ?? 0;
              const isDisabled = filter.value !== 'all' && count === 0;

              return (
                <FilterButton
                  key={filter.value}
                  label={`${filter.label} (${count})`}
                  isActive={currentFilter === filter.value}
                  disabled={isDisabled}
                  onClick={() => !isDisabled && handleFilterChange(filter.value)}
                />
              );
            })}
          </div>

          {isLoading && (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-moas-main"></div>
            </div>
          )}

          {!isLoading && activeSection === 'applications' && (
            <>
              {applications.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-moas-gray-6">지원한 프로젝트가 없습니다.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((application) => (
                    <ProjectListCard
                      key={application.applicationId}
                      application={application}
                      section={activeSection}
                      onCancelApplication={handleCancelApplication}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {!isLoading && activeSection === 'contracts' && (
            <div className="space-y-4">
              {filteredContracts.map((contract) => (
                <div key={contract.id} className="p-4 bg-moas-gray-1 rounded-lg">
                  <p className="text-moas-text">{contract.title}</p>
                  <p className="text-sm text-moas-gray-6">계약 현황 (구현 예정)</p>
                </div>
              ))}
            </div>
          )}

          {!isLoading && totalPages > 1 && activeSection === 'applications' && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default ArtistProjectList;
