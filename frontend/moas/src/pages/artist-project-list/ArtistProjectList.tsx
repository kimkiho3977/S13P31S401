// src/pages/artist-project-list/ArtistProjectList.tsx

import { useState, useEffect, useMemo } from 'react';
import { ProjectListCard } from './components/ProjectListCard';
import { ContractListCard } from './components/ContractListCard';
import { ContractStatusGuide } from './components/ContractStatusGuide';
import { ContractDetailModal } from './components/ContractDetailModal';
import { ArtistSidebar } from './components/ArtistSidebar';
import { Pagination } from './components/Pagination';
import { FilterButton } from './components/FilterButton';
import type { Section, ApplicationStatus, ContractFilterType, ApplicationProject } from './types';
import { APPLICATION_FILTERS, CONTRACT_FILTERS, CONTRACT_STATUS_GROUPS } from './types';
import { PageHeader } from '../../components/layout/PageHeader';
import { getMyApplications, cancelApplication, acceptContract } from '@/api/apply';

const ITEMS_PER_PAGE = 10;

function ArtistProjectList() {
  const [activeSection, setActiveSection] = useState<Section>('applications');
  const [applicationFilter, setApplicationFilter] = useState<ApplicationStatus>('all');
  const [contractFilter, setContractFilter] = useState<ContractFilterType>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const [applications, setApplications] = useState<ApplicationProject[]>([]);
  const [allApplications, setAllApplications] = useState<ApplicationProject[]>([]); // 전체 데이터 저장
  const [contracts, setContracts] = useState<ApplicationProject[]>([]);
  const [allContracts, setAllContracts] = useState<ApplicationProject[]>([]); // 전체 계약 데이터
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const [contractModalOpen, setContractModalOpen] = useState(false);
  const [selectedContractId, setSelectedContractId] = useState<number | null>(null);

  // 지원 현황 필터별 개수 계산
  const applicationCounts = useMemo(() => {
    return {
      all: allApplications.length,
      PENDING: allApplications.filter((app) => app.status === 'PENDING').length,
      OFFERED: allApplications.filter((app) => app.status === 'OFFERED').length,
      REJECTED: allApplications.filter((app) => app.status === 'REJECTED').length,
    };
  }, [allApplications]);

  // 계약 현황 필터별 개수 계산
  const contractCounts = useMemo(() => {
    return {
      all: allContracts.length,
      inProgress: allContracts.filter(
        (app) => app.contract && CONTRACT_STATUS_GROUPS.inProgress.includes(app.contract.status),
      ).length,
      completed: allContracts.filter(
        (app) => app.contract && CONTRACT_STATUS_GROUPS.completed.includes(app.contract.status),
      ).length,
      cancelled: allContracts.filter(
        (app) => app.contract && CONTRACT_STATUS_GROUPS.cancelled.includes(app.contract.status),
      ).length,
    };
  }, [allContracts]);

  useEffect(() => {
    if (activeSection === 'applications') {
      fetchAllApplications();
    }
  }, [activeSection]);

  useEffect(() => {
    if (activeSection === 'contracts') {
      fetchAllContracts();
    }
  }, [activeSection]);

  useEffect(() => {
    if (activeSection === 'applications') {
      fetchApplications();
    }
  }, [applicationFilter, currentPage, allApplications]);

  useEffect(() => {
    if (activeSection === 'contracts') {
      fetchContracts();
    }
  }, [contractFilter, currentPage, allContracts]);

  // 전체 지원 데이터 가져오기 (개수 계산용)
  const fetchAllApplications = async () => {
    try {
      const response = await getMyApplications({
        status: 'all',
        page: 0,
        size: 1000,
      });
      setAllApplications(response.applications);
    } catch (error) {
      console.error('전체 지원 데이터 조회 실패:', error);
    }
  };

  // 전체 계약 데이터 가져오기 (개수 계산용)
  const fetchAllContracts = async () => {
    try {
      const response = await getMyApplications({
        page: 0,
        size: 1000,
      });
      const contractsOnly = response.applications.filter((app) => app.contract !== null);
      setAllContracts(contractsOnly);
    } catch (error) {
      console.error('전체 계약 데이터 조회 실패:', error);
    }
  };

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

  const fetchContracts = async () => {
    try {
      setIsLoading(true);

      let filteredContracts = [...allContracts];

      if (contractFilter !== 'all') {
        const statusGroup = CONTRACT_STATUS_GROUPS[contractFilter];
        filteredContracts = filteredContracts.filter(
          (app) => app.contract && statusGroup.includes(app.contract.status),
        );
      }

      const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
      const endIndex = startIndex + ITEMS_PER_PAGE;
      const paginatedContracts = filteredContracts.slice(startIndex, endIndex);

      setContracts(paginatedContracts);
      setTotalPages(Math.ceil(filteredContracts.length / ITEMS_PER_PAGE));
    } catch (error) {
      console.error('계약 현황 조회 실패:', error);
      alert('계약 현황을 불러오는데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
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

  const handleFilterChange = (filter: ApplicationStatus | ContractFilterType) => {
    if (activeSection === 'applications') {
      setApplicationFilter(filter as ApplicationStatus);
    } else {
      setContractFilter(filter as ContractFilterType);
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
      fetchAllApplications();
      fetchApplications();
    } catch (error) {
      console.error('지원 취소 실패:', error);
      alert('지원 취소에 실패했습니다.');
    }
  };

  const handleSignContract = async (contractId: number) => {
    if (!confirm('계약서에 서명하시겠습니까?')) {
      return;
    }

    try {
      const response = await acceptContract(contractId);
      console.log('계약 수락 성공:', response);
      alert('계약서 서명이 완료되었습니다.');
      fetchAllContracts();
      fetchContracts();
    } catch (error: any) {
      console.error('계약 수락 실패:', error);
      alert(error.response?.data?.message || '계약 수락에 실패했습니다.');
    }
  };

  const handleViewContract = (contractId: number) => {
    setSelectedContractId(contractId);
    setContractModalOpen(true);
  };

  const currentFilters = activeSection === 'applications' ? APPLICATION_FILTERS : CONTRACT_FILTERS;
  const currentFilter = activeSection === 'applications' ? applicationFilter : contractFilter;
  const currentCounts = activeSection === 'applications' ? applicationCounts : contractCounts;

  return (
    <div className="min-h-screen bg-white">
      <header className="w-full py-0 px-0">
        <PageHeader
          title="내 프로젝트"
          description="지원한 프로젝트와 체결된 계약 현황을 확인해보세요."
        />
      </header>

      <div className="flex px-0">
        <ArtistSidebar
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
          applicationCount={applicationCounts.all}
          contractCount={contractCounts.all}
        />

        <main className="flex-1 py-4 pl-4">
          <div className="mb-4 flex gap-2">
            {currentFilters.map((filter) => (
              <FilterButton
                key={filter.value}
                label={filter.label}
                count={currentCounts[filter.value as keyof typeof currentCounts]}
                isActive={currentFilter === filter.value}
                onClick={() => handleFilterChange(filter.value)}
              />
            ))}
          </div>

          {activeSection === 'contracts' && <ContractStatusGuide currentFilter={contractFilter} />}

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
            <>
              {contracts.length === 0 ? (
                <div className="text-center py-20 font-pretendard">
                  <p className="text-moas-gray-6">계약 중인 프로젝트가 없습니다.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {contracts.map((contract) => (
                    <ContractListCard
                      key={contract.applicationId}
                      application={contract}
                      onSignContract={handleSignContract}
                      onViewContract={handleViewContract}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {!isLoading && totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </main>
      </div>

      <ContractDetailModal
        isOpen={contractModalOpen}
        contractId={selectedContractId}
        onClose={() => {
          setContractModalOpen(false);
          setSelectedContractId(null);
        }}
      />
    </div>
  );
}

export default ArtistProjectList;
