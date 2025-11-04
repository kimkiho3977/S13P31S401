// src/pages/leader/ApplicantListPage.tsx
import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import defaultProfile from '@/assets/header/default_profile/default_profile_1.png';
import hourglassIcon from '@/assets/icons/hourglass.svg';
import xMarkIcon from '@/assets/icons/x-mark.svg';
import checkIcon from '@/assets/icons/check.svg';
import chatIcon from '@/assets/icons/chat.svg';
import documentIcon from '@/assets/icons/document.svg';
import { ArrowLeft } from 'lucide-react';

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
  hasUnreadMessage: boolean;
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

// 더미 프로젝트 데이터 (LeaderProjectList의 프로젝트 ID와 매칭)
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
            hasUnreadMessage: true,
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
            hasUnreadMessage: true,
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
            hasUnreadMessage: true,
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
            hasUnreadMessage: true,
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
            hasUnreadMessage: false,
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
            hasUnreadMessage: true,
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
            hasUnreadMessage: true,
          },
          {
            id: 8,
            name: '한지민',
            profileImage: defaultProfile,
            rating: 4.6,
            reviewCount: 10,
            appliedDate: '2025.10.27',
            status: 'waiting',
            statusLabel: '응답 대기 중',
            introduction:
              '하우스와 테크노 전문 DJ로 5년간 활동했습니다. 새로운 프로젝트에 도전하고 싶습니다.',
            hasUnreadMessage: false,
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
            hasUnreadMessage: false,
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
            hasUnreadMessage: true,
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
            hasUnreadMessage: false,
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
            hasUnreadMessage: false,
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
            hasUnreadMessage: false,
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
            hasUnreadMessage: false,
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
            hasUnreadMessage: true,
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
            hasUnreadMessage: true,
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
            hasUnreadMessage: false,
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
            hasUnreadMessage: true,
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
            hasUnreadMessage: false,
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
            hasUnreadMessage: false,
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
            hasUnreadMessage: false,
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
            hasUnreadMessage: false,
          },
        ],
      },
    ],
  },
];

// 상태별 스타일
const getStatusStyle = (status: Applicant['status']) => {
  switch (status) {
    case 'pending':
      return {
        badgeClass: 'bg-moas-gray-2 text-moas-gray-9 border-moas-gray-2',
        buttonClass: 'bg-moas-main text-moas-text hover:bg-moas-main/90',
        buttonText: '계약 제안',
      };
    case 'waiting':
      return {
        badgeClass: 'bg-[#E5F8FF] text-moas-leader border-[#E5F8FF]',
        buttonClass: 'bg-white text-moas-gray-7 border-2 border-moas-gray-3 hover:bg-moas-gray-1',
        buttonText: '응답 대기 중',
      };
    case 'rejected':
      return {
        badgeClass: 'bg-moas-error-bg text-moas-artist border-moas-error-bg',
        buttonClass: 'bg-white text-moas-gray-7 border-2 border-moas-gray-3 hover:bg-moas-gray-1',
        buttonText: '거절함',
      };
    case 'contracted':
      return {
        badgeClass: 'bg-[#FFF9E6] text-[#FEC713] border-[#FFF9E6]',
        buttonClass: 'bg-moas-main text-moas-text hover:bg-moas-main/90',
        buttonText: '계약서 보기',
      };
  }
};

function ApplicantListPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const projectId = searchParams.get('projectId');

  const [expandedPositions, setExpandedPositions] = useState<number[]>([1]);

  const togglePosition = (positionId: number) => {
    setExpandedPositions((prev) =>
      prev.includes(positionId)
        ? prev.filter((id) => id !== positionId)
        : [...prev, positionId],
    );
  };

  // 프로젝트 찾기
  const project = DUMMY_PROJECTS.find((p) => p.id.toString() === projectId) || DUMMY_PROJECTS[0];
  const filteredPositions = project.positions;

  // 통계 계산
  const stats = {
    pending: filteredPositions.flatMap((p) => p.applicants).filter((a) => a.status === 'pending')
      .length,
    waiting: filteredPositions.flatMap((p) => p.applicants).filter((a) => a.status === 'waiting')
      .length,
    rejected: filteredPositions.flatMap((p) => p.applicants).filter((a) => a.status === 'rejected')
      .length,
    contracted: filteredPositions
      .flatMap((p) => p.applicants)
      .filter((a) => a.status === 'contracted').length,
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="mx-auto min-h-screen max-w-[1200px] px-8 py-16 font-pretendard">
      {/* 헤더 */}
      <div className="mb-12 flex items-center gap-4">
        <button
          onClick={handleBack}
          className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-moas-gray-1"
        >
          <ArrowLeft className="h-6 w-6 text-moas-text" />
        </button>
        <h1 className="text-[40px] font-bold leading-none text-moas-text">{project.name}</h1>
      </div>

      {/* 통계 카드 */}
      <div className="mb-12 flex items-center gap-6 rounded-2xl bg-white px-10 py-8 shadow-md">
        {/* 미결정 */}
        <div className="flex flex-1 items-center gap-5">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-moas-gray-2">
            <span className="font-pretendard text-[36px] font-bold leading-none text-moas-gray-9">
              ?
            </span>
          </div>
          <div className="flex flex-col items-start gap-1">
            <p className="text-[16px] font-semibold text-moas-gray-7">미결정</p>
            <p className="font-pretendard text-[40px] font-bold leading-none text-moas-gray-9">
              {stats.pending}
            </p>
          </div>
        </div>

        {/* 구분선 */}
        <div className="h-20 w-[2px] shrink-0 bg-moas-gray-3" />

        {/* 응답 대기 */}
        <div className="flex flex-1 items-center gap-5">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#E5F8FF]">
            <img src={hourglassIcon} alt="대기" className="h-10 w-10 object-contain" />
          </div>
          <div className="flex flex-col items-start gap-1">
            <p className="text-[16px] font-semibold text-moas-leader">응답 대기</p>
            <p className="font-pretendard text-[40px] font-bold leading-none text-moas-leader">
              {stats.waiting}
            </p>
          </div>
        </div>

        {/* 구분선 */}
        <div className="h-20 w-[2px] shrink-0 bg-moas-gray-3" />

        {/* 거절 완료 */}
        <div className="flex flex-1 items-center gap-5">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-moas-error-bg">
            <img src={xMarkIcon} alt="거절" className="h-10 w-10 object-contain" />
          </div>
          <div className="flex flex-col items-start gap-1">
            <p className="text-[16px] font-semibold text-moas-artist">거절 완료</p>
            <p className="font-pretendard text-[40px] font-bold leading-none text-moas-artist">
              {stats.rejected}
            </p>
          </div>
        </div>

        {/* 구분선 */}
        <div className="h-20 w-[2px] shrink-0 bg-moas-gray-3" />

        {/* 계약 완료 */}
        <div className="flex flex-1 items-center gap-5">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#FFF9E6]">
            <img src={checkIcon} alt="완료" className="h-10 w-10 object-contain" />
          </div>
          <div className="flex flex-col items-start gap-1">
            <p className="text-[16px] font-semibold text-[#FEC713]">계약 완료</p>
            <p className="font-pretendard text-[40px] font-bold leading-none text-[#FEC713]">
              {stats.contracted}
            </p>
          </div>
        </div>
      </div>

      {/* 포지션 리스트 */}
      <div className="space-y-4">
        {filteredPositions.map((position) => (
          <div
            key={position.id}
            className="overflow-hidden rounded-2xl border-2 border-moas-gray-2 bg-white"
          >
            {/* 포지션 헤더 */}
            <button
              onClick={() => togglePosition(position.id)}
              className="flex w-full items-center justify-between px-8 py-6 transition-colors hover:bg-moas-gray-1"
            >
              <div className="flex items-center gap-4">
                <h3 className="text-[24px] font-bold text-moas-text">
                  {position.category} - {position.position}
                </h3>
                <Badge
                  className={`h-[32px] rounded-full px-4 font-medium ${
                    position.status === 'recruiting'
                      ? 'bg-moas-leader text-white'
                      : 'bg-moas-gray-3 text-moas-gray-7'
                  }`}
                >
                  {position.status === 'recruiting' ? '모집중' : '마감'}
                </Badge>
                <span className="text-[16px] font-medium text-moas-gray-6">
                  모집 인원: {position.recruitCount}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[16px] font-medium text-moas-gray-6">
                  지원자 {position.applicants.length}명
                </span>
                {expandedPositions.includes(position.id) ? (
                  <ChevronUp className="h-6 w-6 text-moas-gray-6" />
                ) : (
                  <ChevronDown className="h-6 w-6 text-moas-gray-6" />
                )}
              </div>
            </button>

            {/* 지원자 리스트 */}
            {expandedPositions.includes(position.id) && position.applicants.length > 0 && (
              <div className="border-t-2 border-moas-gray-2 bg-moas-gray-1 px-8 py-6">
                <div className="space-y-4">
                  {position.applicants.map((applicant) => {
                    const statusStyle = getStatusStyle(applicant.status);
                    return (
                      <div key={applicant.id} className="rounded-xl bg-white px-6 py-5 shadow-sm">
                        {/* 지원자 정보 */}
                        <div className="mb-4 flex items-start justify-between">
                          <div className="flex items-center gap-4">
                            {/* 프로필 이미지 */}
                            <img
                              src={applicant.profileImage}
                              alt={applicant.name}
                              className="h-12 w-12 rounded-full object-cover"
                            />

                            {/* 이름 & 평점 */}
                            <div>
                              <div className="mb-1 flex items-center gap-2">
                                <h4 className="text-[18px] font-bold text-moas-text">
                                  {applicant.name}
                                </h4>
                                <Badge className={statusStyle.badgeClass}>
                                  {applicant.statusLabel}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2 text-[14px] text-moas-gray-6">
                                <span>⭐ {applicant.rating}</span>
                                <span className="text-moas-gray-4">|</span>
                                <span>리뷰 {applicant.reviewCount}개</span>
                                <span className="text-moas-gray-4">|</span>
                                <span>{applicant.appliedDate} 지원</span>
                              </div>
                            </div>
                          </div>

                          {/* 우측 버튼 그룹 */}
                          <div className="flex items-center gap-3">
                            {/* 채팅 버튼 */}
                            <button className="relative flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-moas-gray-1">
                              <img
                                src={chatIcon}
                                alt="채팅"
                                className="h-6 w-6 object-contain"
                              />
                              {applicant.hasUnreadMessage && (
                                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-moas-artist" />
                              )}
                            </button>

                            {/* 포트폴리오 버튼 */}
                            <button className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-moas-gray-1">
                              <img
                                src={documentIcon}
                                alt="포트폴리오"
                                className="h-6 w-6 object-contain"
                              />
                            </button>

                            {/* 상태별 버튼 */}
                            <button
                              className={`h-10 rounded-lg px-6 text-[14px] font-bold transition-all ${statusStyle.buttonClass}`}
                            >
                              {statusStyle.buttonText}
                            </button>
                          </div>
                        </div>

                        {/* 지원 소개 */}
                        <p className="text-[15px] leading-relaxed text-moas-gray-8">
                          " {applicant.introduction} "
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ApplicantListPage;
