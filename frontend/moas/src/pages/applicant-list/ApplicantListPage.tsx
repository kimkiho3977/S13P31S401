/**
 * ApplicantListPage
 *
 * Description:
 * 리더가 프로젝트별 지원자 목록을 확인하는 페이지
 * - 프로젝트 ID로 필터링된 포지션 및 지원자 표시
 * - 상태별 통계 카드 (미결정, 응답대기, 거절, 계약)
 * - 포지션별 지원자 목록 확장/축소
 */

import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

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
  contractStatus?: 'PENDING' | 'DECLINED' | 'WITHDRAWN' | 'ARTIST_SIGNED'; // 계약 상태
  contractId?: number; // 계약서 ID
  userId?: number; // 아티스트 사용자 ID (포트폴리오 조회용)
}

interface Position {
  id: number;
  category: string;
  position: string;
  status: 'recruiting' | 'closed';
  recruitCount: string;
  applicants: Applicant[];
}

interface Project {
  id: number;
  name: string;
  positions: Position[];
}

const DUMMY_PROJECTS: Project[] = [
  {
    id: 1,
    name: '2025 신년 음악 축제 프로젝트',
    positions: [
      {
        id: 1,
        category: '음악/공연',
        position: '가수',
        status: 'recruiting',
        recruitCount: '2/3',
        applicants: [
          {
            id: 1,
            name: '김수진',
            profileImage: defaultProfile,
            rating: 4.8,
            reviewCount: 12,
            appliedDate: '2025.10.27',
            status: 'pending',
            statusLabel: '미결정',
            introduction:
              '최신 프로젝트도 가능 스펙에 능숙하며, 특히 성능 최적화와 사용자 경험 개선에 관심이 많습니다. 함께할 팀에서 나의 클래스를 한껏 발휘해보고 싶습니다. 잘 부탁드립니다.',
            unreadMessageCount: 3,
            userId: 1, // DB member_id와 연결
          },
          {
            id: 2,
            name: '이지은',
            profileImage: defaultProfile,
            rating: 4.8,
            reviewCount: 12,
            appliedDate: '2025.10.27',
            status: 'waiting',
            statusLabel: '응답 대기 중',
            introduction:
              '최신 프로젝트도 가능 스펙에 능숙하며, 특히 성능 최적화와 사용자 경험 개선에 관심이 많습니다.',
            unreadMessageCount: 1,
            contractStatus: 'PENDING', // 아티스트 응답 대기중
            contractId: 201,
            userId: 2,
          },
          {
            id: 3,
            name: '박민수',
            profileImage: defaultProfile,
            rating: 4.8,
            reviewCount: 12,
            appliedDate: '2025.10.27',
            status: 'rejected',
            statusLabel: '거절함',
            introduction:
              '최신 프로젝트도 가능 스펙에 능숙하며, 특히 성능 최적화와 사용자 경험 개선에 관심이 많습니다.',
            unreadMessageCount: 2,
            userId: 3,
          },
          {
            id: 4,
            name: '최영희',
            profileImage: defaultProfile,
            rating: 4.8,
            reviewCount: 12,
            appliedDate: '2025.10.27',
            status: 'contracted',
            statusLabel: '계약서 보기',
            introduction:
              '최신 프로젝트도 가능 스펙에 능숙하며, 특히 성능 최적화와 사용자 경험 개선에 관심이 많습니다.',
            unreadMessageCount: 5,
            userId: 4,
          },
          {
            id: 5,
            name: '강태민',
            profileImage: defaultProfile,
            rating: 4.5,
            reviewCount: 8,
            appliedDate: '2025.10.26',
            status: 'pending',
            statusLabel: '미결정',
            introduction:
              '10년 경력의 보컬리스트입니다. 다양한 장르의 음악을 소화할 수 있으며, 팀 협업에 자신 있습니다.',
            unreadMessageCount: 0,
            userId: 5,
          },
          {
            id: 6,
            name: '윤서아',
            profileImage: defaultProfile,
            rating: 4.9,
            reviewCount: 25,
            appliedDate: '2025.10.25',
            status: 'waiting',
            statusLabel: '응답 대기 중',
            introduction:
              '뮤지컬 배우 출신으로 라이브 공연 경험이 풍부합니다. 프로젝트에 열정을 다하겠습니다.',
            unreadMessageCount: 7,
            contractStatus: 'DECLINED', // 아티스트가 계약을 거절함
            contractId: 202,
            userId: 6,
          },
        ],
      },
      {
        id: 2,
        category: '음악/공연',
        position: 'DJ',
        status: 'recruiting',
        recruitCount: '1/2',
        applicants: [
          {
            id: 7,
            name: '정현우',
            profileImage: defaultProfile,
            rating: 4.7,
            reviewCount: 15,
            appliedDate: '2025.10.28',
            status: 'pending',
            statusLabel: '미결정',
            introduction:
              'EDM과 힙합 장르를 주로 다루는 DJ입니다. 클럽과 페스티벌 공연 경험이 많습니다.',
            unreadMessageCount: 4,
            userId: 7,
          },
          {
            id: 8,
            name: '한지민',
            profileImage: defaultProfile,
            rating: 4.6,
            reviewCount: 10,
            appliedDate: '2025.10.27',
            status: 'rejected',
            statusLabel: '거절 완료',
            introduction:
              '하우스와 테크노 전문 DJ로 5년간 활동했습니다. 새로운 프로젝트에 도전하고 싶습니다.',
            unreadMessageCount: 0,
            contractStatus: 'WITHDRAWN', // 리더가 계약을 철회함 (거절로 분류)
            contractId: 203,
            userId: 8,
          },
          {
            id: 9,
            name: '오성민',
            profileImage: defaultProfile,
            rating: 4.3,
            reviewCount: 7,
            appliedDate: '2025.10.26',
            status: 'contracted',
            statusLabel: '계약서 보기',
            introduction:
              '다양한 이벤트에서 DJ로 활동 중입니다. 분위기 메이킹에 자신 있습니다.',
            unreadMessageCount: 0,
            userId: 9,
          },
        ],
      },
      {
        id: 3,
        category: '사진/영상/미디어',
        position: '포토그래퍼',
        status: 'recruiting',
        recruitCount: '2/3',
        applicants: [
          {
            id: 10,
            name: '서지훈',
            profileImage: defaultProfile,
            rating: 4.9,
            reviewCount: 30,
            appliedDate: '2025.10.29',
            status: 'pending',
            statusLabel: '미결정',
            introduction:
              '패션 및 인물 사진 전문 포토그래퍼입니다. 감각적인 구도와 조명으로 최고의 결과물을 만들어드립니다.',
            unreadMessageCount: 2,
            userId: 10,
          },
          {
            id: 11,
            name: '임소영',
            profileImage: defaultProfile,
            rating: 4.8,
            reviewCount: 22,
            appliedDate: '2025.10.28',
            status: 'rejected',
            statusLabel: '거절함',
            introduction:
              '제품 사진과 광고 촬영 전문입니다. 브랜드 가치를 높이는 비주얼을 제공합니다.',
            unreadMessageCount: 0,
            userId: 11,
          },
        ],
      },
      {
        id: 4,
        category: '디자인',
        position: '일러스트레이터',
        status: 'closed',
        recruitCount: '3/3',
        applicants: [
          {
            id: 12,
            name: '김예린',
            profileImage: defaultProfile,
            rating: 4.9,
            reviewCount: 28,
            appliedDate: '2025.10.25',
            status: 'contracted',
            statusLabel: '계약서 보기',
            introduction:
              '디지털 일러스트 전문으로 다양한 스타일을 구사할 수 있습니다. 캐릭터 디자인과 배경 작업 모두 가능합니다.',
            unreadMessageCount: 0,
            userId: 12,
          },
          {
            id: 13,
            name: '배준호',
            profileImage: defaultProfile,
            rating: 4.7,
            reviewCount: 18,
            appliedDate: '2025.10.24',
            status: 'contracted',
            statusLabel: '계약서 보기',
            introduction:
              '광고 및 출판 일러스트를 주로 작업합니다. 빠른 작업 속도와 퀄리티를 자랑합니다.',
            unreadMessageCount: 0,
            userId: 13,
          },
          {
            id: 14,
            name: '조미연',
            profileImage: defaultProfile,
            rating: 4.6,
            reviewCount: 14,
            appliedDate: '2025.10.23',
            status: 'rejected',
            statusLabel: '거절함',
            introduction:
              '동화책과 그림책 일러스트 경력 7년입니다. 따뜻하고 친근한 스타일이 특징입니다.',
            unreadMessageCount: 0,
            userId: 14,
          },
        ],
      },
      {
        id: 5,
        category: '사진/영상/미디어',
        position: '영상 편집자',
        status: 'recruiting',
        recruitCount: '1/2',
        applicants: [
          {
            id: 15,
            name: '양동현',
            profileImage: defaultProfile,
            rating: 4.8,
            reviewCount: 20,
            appliedDate: '2025.10.29',
            status: 'pending',
            statusLabel: '미결정',
            introduction:
              'Premiere Pro와 After Effects를 활용한 영상 편집 전문가입니다. 모션 그래픽과 컬러 그레이딩에 강점이 있습니다.',
            unreadMessageCount: 6,
            userId: 15,
          },
          {
            id: 16,
            name: '송하은',
            profileImage: defaultProfile,
            rating: 4.7,
            reviewCount: 16,
            appliedDate: '2025.10.28',
            status: 'waiting',
            statusLabel: '응답 대기 중',
            introduction:
              '유튜브 영상과 광고 편집 경험이 많습니다. 트렌디한 감각으로 시청자를 사로잡는 영상을 만듭니다.',
            unreadMessageCount: 1,
            contractStatus: 'ARTIST_SIGNED', // 아티스트가 서명 완료
            contractId: 1, // 실제 DB contract ID (ARTIST_SIGNED 상태)
            userId: 16, // 아티스트 사용자 ID
          },
          {
            id: 17,
            name: '류재석',
            profileImage: defaultProfile,
            rating: 4.5,
            reviewCount: 11,
            appliedDate: '2025.10.27',
            status: 'rejected',
            statusLabel: '거절함',
            introduction:
              '다큐멘터리와 영화 편집 경력이 있습니다. 스토리텔링이 강한 영상 제작이 전문입니다.',
            unreadMessageCount: 0,
            userId: 17,
          },
        ],
      },
    ],
  },
  {
    id: 2,
    name: '재즈 바 오픈 공연',
    positions: [
      {
        id: 6,
        category: '음악/공연',
        position: '가수',
        status: 'recruiting',
        recruitCount: '1/2',
        applicants: [
          {
            id: 18,
            name: '김민준',
            profileImage: defaultProfile,
            rating: 4.6,
            reviewCount: 9,
            appliedDate: '2025.10.30',
            status: 'pending',
            statusLabel: '미결정',
            introduction: '발라드와 R&B 장르를 주로 부릅니다. 감성적인 보컬이 강점입니다.',
            unreadMessageCount: 3,
            userId: 18,
          },
          {
            id: 19,
            name: '이서연',
            profileImage: defaultProfile,
            rating: 4.9,
            reviewCount: 21,
            appliedDate: '2025.10.29',
            status: 'waiting',
            statusLabel: '응답 대기 중',
            introduction: '재즈 보컬 전문입니다. 다양한 공연 경험이 있습니다.',
            unreadMessageCount: 0,
            userId: 19,
          },
          {
            id: 20,
            name: '박지훈',
            profileImage: defaultProfile,
            rating: 4.4,
            reviewCount: 6,
            appliedDate: '2025.10.28',
            status: 'rejected',
            statusLabel: '거절함',
            introduction: '락 보컬리스트입니다. 강렬한 무대를 만들어드립니다.',
            unreadMessageCount: 0,
            userId: 20,
          },
        ],
      },
    ],
  },
  {
    id: 3,
    name: '브랜드 리뉴얼 디자인 프로젝트',
    positions: [
      {
        id: 7,
        category: '디자인',
        position: '그래픽 디자이너',
        status: 'closed',
        recruitCount: '2/2',
        applicants: [
          {
            id: 21,
            name: '최유진',
            profileImage: defaultProfile,
            rating: 4.8,
            reviewCount: 17,
            appliedDate: '2025.10.26',
            status: 'contracted',
            statusLabel: '계약서 보기',
            introduction: '브랜드 아이덴티티 디자인 전문입니다. 트렌디한 감각을 가지고 있습니다.',
            unreadMessageCount: 0,
            userId: 21,
          },
          {
            id: 22,
            name: '정민수',
            profileImage: defaultProfile,
            rating: 4.7,
            reviewCount: 13,
            appliedDate: '2025.10.25',
            status: 'contracted',
            statusLabel: '계약서 보기',
            introduction: '편집 디자인과 타이포그래피가 강점입니다.',
            unreadMessageCount: 0,
            userId: 22,
          },
        ],
      },
    ],
  },
];

function ApplicantListPage() {
  // 라우팅 훅
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // URL에서 프로젝트 ID 가져오기
  const projectId = searchParams.get('projectId');

  // 상태
  const [expandedPositions, setExpandedPositions] = useState<number[]>([1]);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);

  // 필터 옵션
  const STATUS_OPTIONS = ['전체', '미결정', '협의중', '거절 완료', '계약 완료'] as const;

  // 프로젝트 찾기 및 필터링
  const project = DUMMY_PROJECTS.find((p) => p.id.toString() === projectId) || DUMMY_PROJECTS[0];

  // 상태 매핑 (배지 라벨)
  const STATUS_LABEL_MAP: Record<string, string> = {
    pending: '미결정',
    waiting: '응답 대기',
    rejected: '거절 완료',
    contracted: '계약 완료',
  };

  // 상태별 필터링
  const filteredPositions = project.positions.map((position) => ({
    ...position,
    applicants: position.applicants.filter((applicant) => {
      // "전체" 선택 또는 아무것도 선택 안 했을 때
      if (selectedStatuses.length === 0 || selectedStatuses.includes('전체')) return true;
      const statusLabel = STATUS_LABEL_MAP[applicant.status];
      return selectedStatuses.includes(statusLabel);
    }),
  }));

  // 총 지원자 수 계산 (필터링 전)
  const totalApplicants = project.positions.flatMap((p) => p.applicants).length;

  // 통계 계산 (필터링 전 전체 데이터 기준)
  const stats = {
    pending: project.positions
      .flatMap((p) => p.applicants)
      .filter((a) => a.status === 'pending').length,
    waiting: project.positions
      .flatMap((p) => p.applicants)
      .filter((a) => a.status === 'waiting').length,
    rejected: project.positions
      .flatMap((p) => p.applicants)
      .filter((a) => a.status === 'rejected').length,
    contracted: project.positions
      .flatMap((p) => p.applicants)
      .filter((a) => a.status === 'contracted').length,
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
    // TODO: API 호출하여 포지션 모집 마감 처리
    console.log('모집 마감:', positionId);
  };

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
        <h1 className="text-[32px] font-bold leading-none text-moas-text">{project.name}</h1>
      </div>

      {/* 통계 카드 */}
      <div className="mb-6 flex items-center justify-center gap-6 rounded-2xl bg-white px-10 py-8 shadow-md">
        <StatsCard
          label="미결정"
          count={stats.pending}
          iconType="text"
          bgColor="bg-moas-gray-2"
          textColor="text-moas-gray-9"
        />

        <div className="h-16 w-0.5 shrink-0 self-center bg-moas-gray-3" />

        <StatsCard
          label="협의중"
          count={stats.waiting}
          iconType="image"
          iconSrc={hourglassIcon}
          bgColor="bg-[#E5F8FF]"
          textColor="text-moas-leader"
        />

        <div className="h-16 w-0.5 shrink-0 self-center bg-moas-gray-3" />

        <StatsCard
          label="거절 완료"
          count={stats.rejected}
          iconType="image"
          iconSrc={xMarkIcon}
          bgColor="bg-moas-error-bg"
          textColor="text-moas-artist"
        />

        <div className="h-16 w-0.5 shrink-0 self-center bg-moas-gray-3" />

        <StatsCard
          label="계약 완료"
          count={stats.contracted}
          iconType="image"
          iconSrc={checkIcon}
          bgColor="bg-[#FFF9E6]"
          textColor="text-[#FEC713]"
        />
      </div>

      {/* 총 지원자 수 & 필터 */}
      <div className="mb-4 flex items-center justify-between px-2">
        <p className="text-[16px] font-medium text-moas-gray-8">
          총 지원자: <span className="font-bold text-moas-text">{totalApplicants}명</span>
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
