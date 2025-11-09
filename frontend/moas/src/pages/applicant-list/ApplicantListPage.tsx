/**
 * ApplicantListPage
 *
 * Description:
 * 리더가 프로젝트별 계약 현황을 확인하는 페이지
 * - 프로젝트 ID로 필터링된 포지션별 계약 현황 표시
 * - 상태별 통계 카드 (제안됨, 진행중, 거절/취소, 완료)
 * - 포지션별 계약 목록 확장/축소
 */

import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getProjectApplications } from '@/api/contract';
import { getProjectById } from '@/api/project';
import type { ProjectApplicationItem } from '@/types/contract';

import defaultProfile from '@/assets/header/default_profile/default_profile_1.png';
import checkIcon from '@/assets/icons/check.svg';
import filterIcon from '@/assets/icons/filter.svg';
import hourglassIcon from '@/assets/icons/hourglass.svg';
import xMarkIcon from '@/assets/icons/x-mark.svg';

import { FilterModal } from '@/components/common/FilterModal';

import { ApplicantCard } from './components/ApplicantCard';
import { PositionCard } from './components/PositionCard';
import { StatsCard } from './components/StatsCard';

interface Applicant {
  id: number;
  name: string;
  profileImage: string;
  rating: number;
  reviewCount: number;
  appliedDate: string;
  status: 'pending' | 'waiting' | 'rejected' | 'contracted';
  statusLabel: string;
  introduction: string;
  unreadMessageCount?: number;
  contractStatus?: string;
  contractId?: number;
  userId?: number;
  totalAmount?: number;
}

interface Position {
  id: number;
  category: string;
  position: string;
  status: 'recruiting' | 'closed';
  recruitCount: string;
  applicants: Applicant[];
}

interface ProjectData {
  id: number;
  name: string;
  positions: Position[];
}

function ApplicantListPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('projectId');

  // 상태
  const [projectData, setProjectData] = useState<ProjectData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedPositions, setExpandedPositions] = useState<number[]>([]);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);

  // 계약 상태를 UI 상태로 매핑
  const mapContractStatusToUIStatus = (
    contractStatus: string,
  ): 'pending' | 'waiting' | 'rejected' | 'contracted' => {
    switch (contractStatus) {
      case 'PENDING':
        return 'pending';
      case 'ACCEPTED':
      case 'ARTIST_SIGNED':
      case 'PAYMENT_PENDING':
        return 'waiting';
      case 'DECLINED':
      case 'WITHDRAWN':
      case 'CANCELED':
      case 'CANCELLATION_REQUESTED':
        return 'rejected';
      case 'COMPLETED':
      case 'SETTLED':
        return 'contracted';
      default:
        return 'pending';
    }
  };

  // 계약 상태를 라벨로 변환
  const getStatusLabel = (contractStatus: string): string => {
    switch (contractStatus) {
      case 'PENDING':
        return '제안됨';
      case 'ACCEPTED':
        return '진행중';
      case 'ARTIST_SIGNED':
        return '서명 완료';
      case 'PAYMENT_PENDING':
        return '결제 대기';
      case 'DECLINED':
        return '거절됨';
      case 'WITHDRAWN':
        return '철회됨';
      case 'CANCELED':
        return '취소됨';
      case 'CANCELLATION_REQUESTED':
        return '취소 요청';
      case 'COMPLETED':
        return '완료';
      case 'SETTLED':
        return '정산 완료';
      default:
        return '알 수 없음';
    }
  };

  // API 데이터 로드
  useEffect(() => {
    const loadContracts = async () => {
      if (!projectId) return;

      try {
        setIsLoading(true);
        setError(null);

        console.log('프로젝트 지원 목록 조회 시작:', projectId);

        // 프로젝트 상세 정보와 지원 목록을 동시에 조회
        const [projectInfo, applicationsResponse] = await Promise.all([
          getProjectById(Number(projectId)),
          getProjectApplications(Number(projectId)),
        ]);

        console.log('프로젝트 정보:', projectInfo);
        console.log('지원 목록:', applicationsResponse);

        // 포지션별로 그룹핑
        const positionMap = new Map<number, Position>();

        applicationsResponse.applications.forEach((application: ProjectApplicationItem) => {
          const positionId = application.position.projectPositionId;
          const positionName = application.position.positionName;
          const categoryName = application.position.categoryName;

          if (!positionMap.has(positionId)) {
            // 프로젝트 상세에서 해당 포지션의 카테고리 정보 찾기
            const projectPosition = projectInfo.positions.find(
              p => p.projectPositionId === positionId
            );

            const category = categoryName || projectPosition?.categoryName || '카테고리';

            positionMap.set(positionId, {
              id: positionId,
              category: category, // API에서 제공하는 실제 카테고리 이름 사용
              position: positionName,
              status: application.position.positionStatus === 'RECRUITING' ? 'recruiting' : 'closed',
              recruitCount: '0/0',
              applicants: [],
            });
          }

          const position = positionMap.get(positionId)!;

          // applicationStatus와 contractStatus를 기반으로 UI 상태 결정
          let uiStatus: 'pending' | 'waiting' | 'rejected' | 'contracted' = 'pending';
          let statusLabel = '미결정';

          if (application.contractStatus) {
            // 계약이 있는 경우
            uiStatus = mapContractStatusToUIStatus(application.contractStatus);
            statusLabel = getStatusLabel(application.contractStatus);
          } else {
            // 계약이 없는 경우 applicationStatus 기반
            switch (application.applicationStatus) {
              case 'PENDING':
                uiStatus = 'pending';
                statusLabel = '미결정';
                break;
              case 'OFFERED':
                uiStatus = 'waiting';
                statusLabel = '제안됨';
                break;
              case 'REJECTED':
                uiStatus = 'rejected';
                statusLabel = '거절됨';
                break;
              case 'COMPLETED':
                uiStatus = 'contracted';
                statusLabel = '완료';
                break;
            }
          }

          position.applicants.push({
            id: application.applicationId,
            name: application.applicant.nickname,
            profileImage: application.applicant.profileImageUrl || defaultProfile,
            rating: application.applicant.averageRating,
            reviewCount: application.applicant.reviewCount,
            appliedDate: new Date(application.createdAt).toLocaleDateString('ko-KR'),
            status: uiStatus,
            statusLabel: statusLabel,
            introduction: application.message || '',
            contractStatus: application.contractStatus,
            contractId: application.contractId,
            userId: application.applicant.userId,
          });
        });

        // 포지션별 계약 수 업데이트
        positionMap.forEach((position) => {
          const total = position.applicants.length;
          const contracted = position.applicants.filter((a) => a.status === 'contracted').length;
          position.recruitCount = `${contracted}/${total}`;
        });

        setProjectData({
          id: Number(projectId),
          name: projectInfo.title,
          positions: Array.from(positionMap.values()),
        });

        // 첫 번째 포지션을 자동으로 확장
        if (positionMap.size > 0) {
          setExpandedPositions([Array.from(positionMap.keys())[0]]);
        }
      } catch (error: any) {
        console.error('계약 목록 조회 실패:', error);
        console.error('에러 상세:', error.response?.data);
        console.error('에러 상태:', error.response?.status);

        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          '계약 목록을 불러오는데 실패했습니다.';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    loadContracts();
  }, [projectId]);

  // 필터 옵션
  const STATUS_OPTIONS = ['전체', '제안됨', '진행중', '거절/취소', '완료'] as const;

  // 상태 매핑
  const STATUS_LABEL_MAP: Record<string, string> = {
    pending: '제안됨',
    waiting: '진행중',
    rejected: '거절/취소',
    contracted: '완료',
  };

  // 상태별 필터링
  const filteredPositions =
    projectData?.positions.map((position) => ({
      ...position,
      applicants: position.applicants.filter((applicant) => {
        if (selectedStatuses.length === 0 || selectedStatuses.includes('전체')) return true;
        const statusLabel = STATUS_LABEL_MAP[applicant.status];
        return selectedStatuses.includes(statusLabel);
      }),
    })) || [];

  // 총 계약 수 계산
  const totalApplicants = projectData?.positions.flatMap((p) => p.applicants).length || 0;

  // 통계 계산
  const stats = {
    pending:
      projectData?.positions.flatMap((p) => p.applicants).filter((a) => a.status === 'pending')
        .length || 0,
    waiting:
      projectData?.positions.flatMap((p) => p.applicants).filter((a) => a.status === 'waiting')
        .length || 0,
    rejected:
      projectData?.positions.flatMap((p) => p.applicants).filter((a) => a.status === 'rejected')
        .length || 0,
    contracted:
      projectData?.positions.flatMap((p) => p.applicants).filter((a) => a.status === 'contracted')
        .length || 0,
  };

  // 이벤트 핸들러
  const handleBack = () => {
    navigate(-1);
  };

  const handleTogglePosition = (positionId: number) => {
    setExpandedPositions((prev) =>
      prev.includes(positionId)
        ? prev.filter((id) => id !== positionId)
        : [...prev, positionId],
    );
  };

  const handleToggleFilter = (status: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status],
    );
  };

  const handleApplyFilter = () => {
    setIsFilterModalOpen(false);
  };

  const handleCloseFilter = () => {
    setIsFilterModalOpen(false);
  };

  const handleCloseRecruit = (positionId: number) => {
    console.log('모집 마감:', positionId);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-moas-main border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-lg font-bold text-moas-artist">에러가 발생했습니다</p>
        <p className="text-md text-moas-gray-6">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-moas-main px-6 py-2 font-bold text-moas-text transition-opacity hover:opacity-90"
        >
          다시 시도
        </button>
      </div>
    );
  }

  if (!projectData) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-moas-gray-6">프로젝트를 찾을 수 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-[1200px] px-8 font-pretendard">
      {/* 헤더 */}
      <div className="mb-8 flex items-center gap-4">
        <button
          onClick={handleBack}
          className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-moas-gray-1"
        >
          <ArrowLeft className="h-6 w-6 text-moas-text" />
        </button>
        <h1 className="text-[32px] font-bold leading-none text-moas-text">{projectData.name}</h1>
      </div>

      {/* 통계 카드 */}
      <div className="mb-6 flex items-center justify-center gap-6 rounded-2xl bg-white px-10 py-8 shadow-md">
        <StatsCard
          label="제안됨"
          count={stats.pending}
          iconType="text"
          bgColor="bg-[#E5F8FF]"
          textColor="text-[#47B8E0]"
        />

        <div className="h-16 w-0.5 shrink-0 self-center bg-moas-gray-3" />

        <StatsCard
          label="진행중"
          count={stats.waiting}
          iconType="image"
          iconSrc={hourglassIcon}
          bgColor="bg-[#E4FFFA]"
          textColor="text-[#258E93]"
        />

        <div className="h-16 w-0.5 shrink-0 self-center bg-moas-gray-3" />

        <StatsCard
          label="거절/취소"
          count={stats.rejected}
          iconType="image"
          iconSrc={xMarkIcon}
          bgColor="bg-moas-error-bg"
          textColor="text-moas-artist"
        />

        <div className="h-16 w-0.5 shrink-0 self-center bg-moas-gray-3" />

        <StatsCard
          label="완료"
          count={stats.contracted}
          iconType="image"
          iconSrc={checkIcon}
          bgColor="bg-[#FFF9E6]"
          textColor="text-[#FEC713]"
        />
      </div>

      {/* 총 계약 수 & 필터 */}
      <div className="mb-4 flex items-center justify-between px-2">
        <p className="text-[16px] font-medium text-moas-gray-8">
          총 계약: <span className="font-bold text-moas-text">{totalApplicants}건</span>
        </p>
        <button
          onClick={() => setIsFilterModalOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-moas-gray-1"
        >
          <img src={filterIcon} alt="필터" className="h-5 w-5 object-contain" />
        </button>
      </div>

      {/* 포지션 리스트 */}
      <div className="space-y-4">
        {filteredPositions.map((position) => (
          <PositionCard
            key={position.id}
            position={position}
            isExpanded={expandedPositions.includes(position.id)}
            onToggle={() => handleTogglePosition(position.id)}
            onCloseRecruit={handleCloseRecruit}
          >
            {position.applicants.map((applicant) => (
              <ApplicantCard key={applicant.id} applicant={applicant} />
            ))}
          </PositionCard>
        ))}
      </div>

      {/* 필터 모달 */}
      {isFilterModalOpen && (
        <FilterModal
          title="상태별 필터"
          options={STATUS_OPTIONS}
          selectedOptions={selectedStatuses}
          onToggle={handleToggleFilter}
          onClose={handleCloseFilter}
          onApply={handleApplyFilter}
        />
      )}
    </div>
  );
}

export default ApplicantListPage;
