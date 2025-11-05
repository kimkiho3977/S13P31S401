/**
 * ApplicantCard Component
 *
 * Props:
 * - applicant (object): 지원자 정보
 *
 * Description:
 * 개별 지원자의 정보와 상태를 표시하는 카드 컴포넌트
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { ConfirmModal } from '@/components/common/ConfirmModal';

import chatIcon from '@/assets/icons/chat.svg';
import documentIcon from '@/assets/icons/document.svg';
import hourglassIcon from '@/assets/icons/hourglass.svg';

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
    badgeLabel: '미결정',
    badgeClass: 'bg-moas-gray-2 text-moas-gray-9 border-moas-gray-2',
  },
  waiting: {
    badgeLabel: '응답 대기',
    badgeClass: 'bg-[#E5F8FF] text-moas-leader border-[#E5F8FF]',
  },
  rejected: {
    badgeLabel: '거절 완료',
    badgeClass: 'bg-moas-error-bg text-moas-artist border-moas-error-bg',
  },
  contracted: {
    badgeLabel: '계약 완료',
    badgeClass: 'bg-[#FFF9E6] text-[#FEC713] border-[#FFF9E6]',
  },
};

export function ApplicantCard({ applicant }: ApplicantCardProps) {
  const navigate = useNavigate();
  const statusStyle = STATUS_STYLES[applicant.status];
  const [showRejectModal, setShowRejectModal] = useState(false);

  const handleRejectClick = () => {
    setShowRejectModal(true);
  };

  const handleRejectConfirm = () => {
    // TODO: API 호출하여 지원 거절 처리
    console.log('지원 거절:', applicant.id);
    setShowRejectModal(false);
  };

  const handleRejectCancel = () => {
    setShowRejectModal(false);
  };

  const handleViewContract = () => {
    // TODO: 실제 계약서 ID로 변경해야 함
    // 현재는 더미 데이터를 위해 applicant.id를 기반으로 contractId 매핑
    const contractIdMap: Record<number, number> = {
      4: 105,  // 최영희 -> 계약서 105
      9: 106,  // 오성민 -> 계약서 106
      12: 107, // 김예린 -> 계약서 107
      13: 108, // 배준호 -> 계약서 108
      21: 107, // 최유진 -> 계약서 107
      22: 108, // 정민수 -> 계약서 108
    };
    const contractId = contractIdMap[applicant.id] || 105;
    navigate(`/contract/${contractId}`);
  };

  const handleContractOffer = () => {
    // 계약서 작성 페이지로 이동 (applicationId를 쿼리 파라미터로 전달)
    navigate(`/contract-draft?applicationId=${applicant.id}`);
  };

  // 상태별 버튼 렌더링
  const renderStatusButtons = () => {
    switch (applicant.status) {
      case 'pending':
        return (
          <>
            <button
              onClick={handleRejectClick}
              className="h-10 rounded-lg border-2 border-moas-gray-2 bg-white px-6 text-[14px] font-bold text-moas-text transition-colors hover:bg-moas-gray-1"
            >
              지원 거절
            </button>
            <button
              onClick={handleContractOffer}
              className="h-10 rounded-lg bg-moas-main px-6 text-[14px] font-bold text-moas-text transition-opacity hover:opacity-90"
            >
              계약 제안
            </button>
          </>
        );
      case 'waiting':
        return (
          <button className="flex h-10 items-center gap-2 rounded-lg border-2 border-moas-gray-2 bg-white px-4 text-[14px] font-bold text-moas-gray-9 transition-colors">
            <img
              src={hourglassIcon}
              alt="응답 대기"
              className="h-4 w-4 object-contain brightness-0 saturate-0 opacity-80 text-moas-gray-9"
            />
            응답 대기 중
          </button>
        );
      case 'rejected':
        return (
          <button className="h-10 rounded-lg bg-moas-gray-1 px-6 text-[14px] font-bold text-moas-gray-8 transition-color">
            거절됨
          </button>
        );
      case 'contracted':
        return (
          <button
            onClick={handleViewContract}
            className="h-10 rounded-lg bg-moas-main px-6 text-[14px] font-bold text-moas-text transition-opacity hover:opacity-90"
          >
            계약서 보기
          </button>
        );
    }
  };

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
            <div className="flex items-center gap-2">
              <h4 className="text-[18px] font-bold text-moas-text">{applicant.name}</h4>
              <Badge className={statusStyle.badgeClass}>{statusStyle.badgeLabel}</Badge>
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
          <button className="relative flex h-10 w-10 items-center justify-center rounded-full bg-moas-gray-1 transition-colors hover:bg-moas-gray-2">
            <img src={chatIcon} alt="채팅" className="h-4.5 w-4.5 object-contain" />
            {applicant.unreadMessageCount !== undefined && applicant.unreadMessageCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-moas-artist text-[11px] font-bold text-white">
                {applicant.unreadMessageCount}
              </span>
            )}
          </button>

          {/* 포트폴리오 버튼 */}
          <button className="flex h-10 w-10 items-center justify-center rounded-full bg-moas-gray-1 transition-colors hover:bg-moas-gray-2">
            <img src={documentIcon} alt="포트폴리오" className="h-6 w-6 object-contain" />
          </button>

          {/* 상태별 버튼 */}
          {renderStatusButtons()}
        </div>
      </div>

      {/* 지원 소개 */}
      <p className="text-[15px] leading-relaxed text-moas-gray-8">" {applicant.introduction} "</p>

      {/* 거절 확인 모달 */}
      {showRejectModal && (
        <ConfirmModal
          title="지원 거절"
          message={`${applicant.name}님의 지원을 거절하시겠습니까?`}
          confirmText="네"
          cancelText="아니오"
          type="danger"
          onConfirm={handleRejectConfirm}
          onCancel={handleRejectCancel}
        />
      )}
    </div>
  );
}
