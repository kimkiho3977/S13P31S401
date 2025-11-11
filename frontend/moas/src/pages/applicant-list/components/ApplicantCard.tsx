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
import { ArtistPortfolioModal } from './ArtistPortfolioModal';
import { rejectApplication } from '@/api/apply';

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
  unreadMessageCount?: number;
  contractStatus?: string; // 모든 계약 상태를 받을 수 있도록 string으로 변경
  contractId?: number;
  userId?: number;
  totalAmount?: number;
}

interface ApplicantCardProps {
  applicant: Applicant;
  position?: {
    id: number;
    category: string;
    position: string;
  };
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

export function ApplicantCard({ applicant, position }: ApplicantCardProps) {
  const navigate = useNavigate();
  const statusStyle = STATUS_STYLES[applicant.status];
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showRejectSuccessModal, setShowRejectSuccessModal] = useState(false);
  const [showPortfolioModal, setShowPortfolioModal] = useState(false);

  const handleRejectClick = () => {
    setShowRejectModal(true);
  };

  const handleRejectConfirm = async () => {
    try {
      console.log('지원 거절:', applicant.id);
      await rejectApplication(applicant.id);
      setShowRejectModal(false);
      setShowRejectSuccessModal(true);
    } catch (error: any) {
      console.error('지원 거절 실패:', error);
      alert(error.response?.data?.message || '지원 거절에 실패했습니다.');
      setShowRejectModal(false);
    }
  };

  const handleRejectSuccessConfirm = () => {
    setShowRejectSuccessModal(false);
    // 페이지 새로고침
    window.location.reload();
  };

  const handleRejectCancel = () => {
    setShowRejectModal(false);
  };

  const handleViewContract = () => {
    // contractId가 있으면 사용
    if (applicant.contractId) {
      navigate(`/contract/${applicant.contractId}`, {
        state: { position }
      });
      return;
    }

    // contractId가 없으면 오류 표시
    alert('계약서 정보를 찾을 수 없습니다.');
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

  const handleCancelContract = () => {
    // TODO: 계약 취소 API 호출 (거절 상태로 변경)
    console.log('계약 취소:', applicant.id);
  };

  const handlePortfolioClick = () => {
    setShowPortfolioModal(true);
  };

  const handleClosePortfolio = () => {
    setShowPortfolioModal(false);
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
              계약서 작성
            </button>
          </>
        );
      case 'waiting':
        // contract.status에 따라 세부 UI 분기
        switch (applicant.contractStatus) {
          case 'PENDING':
            return (
              <button
                onClick={handleViewContract}
                className="h-10 rounded-lg bg-moas-main px-6 text-[14px] font-bold text-moas-text transition-opacity hover:opacity-90"
              >
                계약서 보기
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
                  계약서 재작성
                </button>
              </>
            );
          case 'WITHDRAWN':
            // WITHDRAWN은 rejected 상태로 표시 (거절 완료)
            return null;
          case 'ARTIST_SIGNED':
            return (
              <button
                onClick={handleViewContract}
                className="h-10 rounded-lg bg-moas-main px-6 text-[14px] font-bold text-moas-text transition-opacity hover:opacity-90"
              >
                계약서 보기
              </button>
            );
          case 'PAYMENT_PENDING':
            return (
              <button
                onClick={handleViewContract}
                className="h-10 rounded-lg bg-moas-main px-6 text-[14px] font-bold text-moas-text transition-opacity hover:opacity-90"
              >
                계약서 보기
              </button>
            );
          default:
            // contractStatus가 없는 경우 기본 UI
            return (
              <button
                onClick={handleViewContract}
                className="h-10 rounded-lg bg-moas-main px-6 text-[14px] font-bold text-moas-text transition-opacity hover:opacity-90"
              >
                계약서 보기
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
                  {applicant.contractStatus === 'PAYMENT_PENDING' && (
                    <>
                      <div className="h-2 w-2 rounded-full bg-moas-state-3"></div>
                      <span className="text-[13px] font-medium text-moas-state-3">프로젝트 예산 미결제</span>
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
                {applicant.statusLabel}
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
          <button
            onClick={handlePortfolioClick}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-moas-gray-1 transition-colors hover:bg-moas-gray-2"
          >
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

      {/* 거절 성공 모달 */}
      {showRejectSuccessModal && (
        <ConfirmModal
          title="지원 거절 완료"
          message="성공적으로 거절되었습니다."
          confirmText="확인"
          type="info"
          onConfirm={handleRejectSuccessConfirm}
        />
      )}

      {/* 포트폴리오 모달 */}
      {showPortfolioModal && (
        <ArtistPortfolioModal
          isOpen={showPortfolioModal}
          onClose={handleClosePortfolio}
          artistId={applicant.userId || 0}
          artistName={applicant.name}
        />
      )}
    </div>
  );
}
