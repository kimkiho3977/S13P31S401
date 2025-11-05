/**
 * ApplicantCard Component
 *
 * Props:
 * - applicant (object): 지원자 정보
 *
 * Description:
 * 개별 지원자의 정보와 상태를 표시하는 카드 컴포넌트
 */

import { Badge } from '@/components/ui/badge';

import chatIcon from '@/assets/icons/chat.svg';
import documentIcon from '@/assets/icons/document.svg';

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
  unreadMessageCount?: number; // 읽지 않은 메시지 수
}

interface ApplicantCardProps {
  applicant: Applicant;
}

const STATUS_STYLES = {
  pending: {
    badgeClass: 'bg-moas-gray-2 text-moas-gray-9 border-moas-gray-2',
    buttonClass: 'bg-moas-main text-moas-text hover:bg-moas-main/90',
    buttonText: '계약 제안',
  },
  waiting: {
    badgeClass: 'bg-[#E5F8FF] text-moas-leader border-[#E5F8FF]',
    buttonClass: 'bg-white text-moas-gray-7 border-2 border-moas-gray-3 hover:bg-moas-gray-1',
    buttonText: '응답 대기 중',
  },
  rejected: {
    badgeClass: 'bg-moas-error-bg text-moas-artist border-moas-error-bg',
    buttonClass: 'bg-white text-moas-gray-7 border-2 border-moas-gray-3 hover:bg-moas-gray-1',
    buttonText: '거절함',
  },
  contracted: {
    badgeClass: 'bg-[#FFF9E6] text-[#FEC713] border-[#FFF9E6]',
    buttonClass: 'bg-moas-main text-moas-text hover:bg-moas-main/90',
    buttonText: '계약서 보기',
  },
};

export function ApplicantCard({ applicant }: ApplicantCardProps) {
  const statusStyle = STATUS_STYLES[applicant.status];

  return (
    <div className="rounded-xl bg-white px-6 py-5 shadow-sm">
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
              <h4 className="text-[18px] font-bold text-moas-text">{applicant.name}</h4>
              <Badge className={statusStyle.badgeClass}>{applicant.statusLabel}</Badge>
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
          <button className="relative flex h-11 w-11 items-center justify-center rounded-full bg-moas-gray-1 transition-colors hover:bg-moas-gray-2">
            <img src={chatIcon} alt="채팅" className="h-5 w-5 object-contain" />
            {applicant.unreadMessageCount !== undefined && applicant.unreadMessageCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-moas-artist text-[11px] font-bold text-white">
                {applicant.unreadMessageCount}
              </span>
            )}
          </button>

          {/* 포트폴리오 버튼 */}
          <button className="flex h-11 w-11 items-center justify-center rounded-full bg-moas-gray-1 transition-colors hover:bg-moas-gray-2">
            <img src={documentIcon} alt="포트폴리오" className="h-5 w-5 object-contain" />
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
      <p className="text-[15px] leading-relaxed text-moas-gray-8">" {applicant.introduction} "</p>
    </div>
  );
}
