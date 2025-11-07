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
  contractStatus?: 'PENDING' | 'DECLINED' | 'WITHDRAWN' | 'ARTIST_SIGNED'; // 계약 상태
  contractId?: number; // 계약서 ID
}

interface ApplicantCardProps {
  applicant: Applicant;
}

const STATUS_STYLES = {
  pending: {
    badgeLabel: '미결정',
    badgeClass: 'bg-[#F5F5F5] text-[#666666] border-[#CCCCCC] font-semibold',
  },
  waiting: {
    badgeLabel: '협의중',
    badgeClass: 'bg-[#0091FF] text-white border-[#0091FF] font-semibold',
  },
  rejected: {
    badgeLabel: '거절',
    badgeClass: 'bg-[#FF4D4F] text-white border-[#FF4D4F] font-semibold',
  },
  contracted: {
    badgeLabel: '계약완료',
    badgeClass: 'bg-[#52C41A] text-white border-[#52C41A] font-semibold',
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

  const handleModifyContract = () => {
    // 계약서 수정 페이지로 이동
    if (applicant.contractId) {
      navigate(`/contract-draft?applicationId=${applicant.id}&contractId=${applicant.contractId}`);
    }
  };

  const handleFinalAccept = () => {
    // TODO: 최종 수락 API 호출 및 결제 처리
    console.log('최종 수락:', applicant.id);
  };

  const handleCancelContract = () => {
    // TODO: 계약 취소 API 호출 (거절 상태로 변경)
    console.log('계약 취소:', applicant.id);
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
        // contract.status에 따라 세부 UI 분기
        switch (applicant.contractStatus) {
          case 'PENDING':
            return (
              <button className="flex h-10 items-center gap-2 rounded-lg border-2 border-moas-gray-2 bg-white px-4 text-[14px] font-bold text-moas-gray-9 cursor-not-allowed">
                <img
                  src={hourglassIcon}
                  alt="응답 대기"
                  className="h-4 w-4 object-contain brightness-0 saturate-0 opacity-80 text-moas-gray-9"
                />
                아티스트 응답 대기중
              </button>
            );
          case 'DECLINED':
            return (
              <>
                <button
                  onClick={handleCancelContract}
                  className="h-10 rounded-lg border-2 border-moas-gray-2 bg-white px-6 text-[14px] font-bold text-moas-text transition-colors hover:bg-moas-gray-1"
                >
                  계약 취소
                </button>
                <button
                  onClick={handleModifyContract}
                  className="h-10 rounded-lg bg-moas-main px-6 text-[14px] font-bold text-moas-text transition-opacity hover:opacity-90"
                >
                  수정 제안하기
                </button>
              </>
            );
          case 'WITHDRAWN':
            // WITHDRAWN은 rejected 상태로 표시 (거절 완료)
            return null;
          case 'ARTIST_SIGNED':
            return (
              <button
                onClick={handleFinalAccept}
                className="h-10 rounded-lg bg-moas-main px-6 text-[14px] font-bold text-moas-text transition-opacity hover:opacity-90"
              >
                최종 수락
              </button>
            );
          default:
            // contractStatus가 없는 경우 기본 UI
            return (
              <button className="flex h-10 items-center gap-2 rounded-lg border-2 border-moas-gray-2 bg-white px-4 text-[14px] font-bold text-moas-gray-9">
                <img
                  src={hourglassIcon}
                  alt="응답 대기"
                  className="h-4 w-4 object-contain brightness-0 saturate-0 opacity-80 text-moas-gray-9"
                />
                응답 대기 중
              </button>
            );
        }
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

              {/* 계약 상태 정보 */}
              {applicant.status === 'waiting' && applicant.contractStatus && (
                <>
                  {applicant.contractStatus === 'PENDING' && (
                    <>
                      <div className="h-2 w-2 rounded-full bg-[#FFA940] animate-pulse"></div>
                      <span className="text-[13px] font-medium text-[#FFA940]">아티스트 응답 대기중</span>
                    </>
                  )}
                  {applicant.contractStatus === 'DECLINED' && (
                    <>
                      <div className="h-2 w-2 rounded-full bg-[#FF4D4F]"></div>
                      <span className="text-[13px] font-medium text-[#FF4D4F]">아티스트가 계약을 거절함</span>
                    </>
                  )}
                  {applicant.contractStatus === 'ARTIST_SIGNED' && (
                    <>
                      <div className="h-2 w-2 rounded-full bg-[#52C41A]"></div>
                      <span className="text-[13px] font-medium text-[#52C41A]">아티스트 서명 완료</span>
                    </>
                  )}
                </>
              )}
            </div>
            <div className="flex items-center gap-2 text-[14px] text-moas-gray-6">
              <span>⭐ {applicant.rating}</span>
              <span className="text-moas-gray-4">|</span>
              <span>리뷰 {applicant.reviewCount}개</span>
              <span className="text-moas-gray-4">|</span>
              <span>{applicant.appliedDate} 지원</span>
              <span className="text-moas-gray-4">|</span>
              <Badge className={`${statusStyle.badgeClass} text-[11px] px-2 py-0.5`}>
                {statusStyle.badgeLabel}
              </Badge>
            </div>
          </div>
        </div>

        
      </div>

      {/* 지원 소개 */}
      <p className="mb-4 text-[15px] leading-relaxed text-moas-gray-8">" {applicant.introduction} "</p>

      {/* 구분선 */}
      <div className="mb-4 border-t border-moas-gray-3"></div>

      {/* 하단 영역: 상태별 버튼 그룹 (우측 정렬) */}
      <div className="flex items-center justify-end gap-3">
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

        {renderStatusButtons()}
      </div>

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
