/**
 * ContractViewPage
 *
 * Description:
 * 계약서 상세 조회 페이지
 * - NFT 카드 형태로 계약서 정보 표시
 * - 왼쪽: NFT 카드, 오른쪽: 계약 상세 정보
 *
 * Route: /contract/:contractId
 */

import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Download, MessageCircle, AlertCircle, Hourglass } from 'lucide-react';
import Lottie from 'react-lottie-player';
import type { Contract } from '@/types/contract';
import {
  getContractById,
  getSignatureData,
  finalizeContract,
  confirmPayment,
  declineContract,
  acceptContract,
  withdrawContract,
  cancelContract,
  createReview,
} from '@/api/contract';
import { NFTCard } from './components/NFTCard';
import { ReviewModal } from './components/ReviewModal';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eip712Signer } from '@/components/contract/Eip712Signer';
import { useAuth } from '@/hooks/useAuth';
import { generateContractPDF } from '@/lib/contractPdfGenerator';
import artistSignAnimation from '@/assets/artist_sign.json';
import leaderSignAnimation from '@/assets/leader_sign.json';

export default function ContractViewPage() {
  const { contractId } = useParams<{ contractId: string }>();
  const navigate = useNavigate();
  const { getUserInfoFromStorage } = useAuth();

  const { projectId, otherMemberId, projectTitle, otherMemberName, otherMemberProfileUrl } =
    useLocation().state || {};

  // 현재 로그인한 사용자 정보
  const userInfo = getUserInfoFromStorage();
  const currentUserId = userInfo?.memberId;
  const currentUserRole = userInfo?.role;

  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 리더용 state
  const [showSettlementConfirm, setShowSettlementConfirm] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showAcceptConfirm, setShowAcceptConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasArtistSignature, setHasArtistSignature] = useState(false);
  const [isCheckingSignature, setIsCheckingSignature] = useState(false);

  // 아티스트용 state
  const [showArtistDeclineModal, setShowArtistDeclineModal] = useState(false);
  const [showArtistDeclineSuccessModal, setShowArtistDeclineSuccessModal] = useState(false);
  const [showArtistAcceptModal, setShowArtistAcceptModal] = useState(false);

  // 리더: 계약 철회 모달
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showWithdrawSuccessModal, setShowWithdrawSuccessModal] = useState(false);
  const [showWithdrawErrorModal, setShowWithdrawErrorModal] = useState(false);
  const [withdrawErrorMessage, setWithdrawErrorMessage] = useState('');

  // 계약 취소 요청 모달
  const [showCancelReasonModal, setShowCancelReasonModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelSuccessModal, setShowCancelSuccessModal] = useState(false);
  const [showCancelErrorModal, setShowCancelErrorModal] = useState(false);
  const [cancelErrorMessage, setCancelErrorMessage] = useState('');

  // 정산 완료 모달
  const [showSettlementSuccessModal, setShowSettlementSuccessModal] = useState(false);

  // 리뷰 작성 완료 모달
  const [showReviewSuccessModal, setShowReviewSuccessModal] = useState(false);

  const fetchContract = useCallback(async () => {
    if (!contractId) {
      setError('계약서 ID가 필요합니다.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data = await getContractById(Number(contractId));

      console.log('계약서 데이터:', data);
      setContract(data);
    } catch (err: any) {
      console.error('계약서 조회 실패:', err);

      const errorMessage =
        err.response?.data?.message || err.message || '계약서를 불러오는데 실패했습니다.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [contractId]);

  useEffect(() => {
    fetchContract();
  }, [contractId, fetchContract]);

  const handleBack = () => {
    navigate(-1);
  };

  const handleDownloadContract = async () => {
    if (!contract) {
      alert('계약서 정보를 불러오는 중입니다. 잠시 후 다시 시도해주세요.');
      return;
    }
    try {
      await generateContractPDF(contract);
    } catch (error) {
      console.error('PDF 생성 실패:', error);
      alert('PDF 생성에 실패했습니다. 다시 시도해주세요.');
    }
  };

  const handleChat = () => {
    navigate('/chat', {
      state: { projectId, otherMemberId, projectTitle, otherMemberName, otherMemberProfileUrl },
    });
  };

  const handleSettlementClick = () => {
    setShowSettlementConfirm(true);
  };

  const handleSettlementConfirm = async () => {
    if (!contract) return;

    try {
      // 계약 완료 및 구매 확정 API 호출
      console.log('[ContractView] Confirming payment...');
      const response = await confirmPayment(contract.contractId);

      console.log('[ContractView] Payment confirmed:', response);

      setShowSettlementConfirm(false);

      // 정산 완료 모달 표시
      setShowSettlementSuccessModal(true);
    } catch (err: any) {
      console.error('[ContractView] Payment confirmation failed:', err);
      alert(err.response?.data?.message || '정산 요청에 실패했습니다.');
      setShowSettlementConfirm(false);
    }
  };

  const handleSettlementCancel = () => {
    setShowSettlementConfirm(false);
  };

  // 정산 완료 모달 - 닫기 버튼
  const handleSettlementSuccessClose = () => {
    window.location.reload();
  };

  // 정산 완료 모달 - 리뷰 남기기 버튼
  const handleSettlementSuccessReview = () => {
    setShowSettlementSuccessModal(false);
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async (rating: number, content: string) => {
    if (!contract) return;

    try {
      // 리더가 리뷰를 작성하는 경우 아티스트에게, 아티스트가 작성하는 경우 리더에게
      const revieweeMemberId =
        currentUserId === contract.leader.userId ? contract.artist.userId : contract.leader.userId;

      console.log('[ContractView] Submitting review...', {
        contractId: contract.contractId,
        revieweeMemberId,
        rating,
        comment: content,
      });

      await createReview({
        contractId: contract.contractId,
        revieweeMemberId,
        rating,
        comment: content,
      });

      setShowReviewModal(false);

      // 리뷰 작성 완료 모달 표시
      setShowReviewSuccessModal(true);
    } catch (err: any) {
      console.error('[ContractView] Review submission failed:', err);
      alert(err.response?.data?.message || '리뷰 등록에 실패했습니다.');
    }
  };

  const handleReviewCancel = () => {
    setShowReviewModal(false);
  };

  // 리뷰 작성 완료 모달 - 확인 버튼
  const handleReviewSuccessConfirm = () => {
    window.location.reload();
  };

  // 아티스트 서명 확인
  const checkArtistSignature = useCallback(async () => {
    if (!contractId || contract?.status !== 'ARTIST_SIGNED') return;

    setIsCheckingSignature(true);
    try {
      await getSignatureData(Number(contractId));
      setHasArtistSignature(true);
      console.log('[ContractView] Artist signature confirmed');
    } catch (err) {
      console.error('[ContractView] Artist signature check failed:', err);
      setHasArtistSignature(false);
    } finally {
      setIsCheckingSignature(false);
    }
  }, [contractId, contract?.status]);

  // 계약서 로드 후 ARTIST_SIGNED 상태면 서명 확인
  useEffect(() => {
    if (contract?.status === 'ARTIST_SIGNED') {
      checkArtistSignature();
    }
  }, [contract?.status, checkArtistSignature]);

  const handleAcceptClick = () => {
    setShowAcceptConfirm(true);
  };

  const handleAcceptCancel = () => {
    setShowAcceptConfirm(false);
  };

  // 결제 재시도 (PAYMENT_PENDING 상태에서)
  const handleRetryPayment = async () => {
    if (!contract) return;

    // leaderSignature가 없으면 에러
    if (!contract.leaderSignature) {
      alert('리더 서명 정보가 없습니다. 계약서를 다시 확인해주세요.');
      return;
    }

    try {
      // 1. finalize API를 다시 호출해서 실제 paymentInfo 받아오기
      console.log('[ContractView] Retrying payment - fetching payment info...');
      console.log('[ContractView] Using leaderSignature:', contract.leaderSignature);

      const response = await finalizeContract(contract.contractId, {
        leaderSignature: contract.leaderSignature,
      });

      console.log('[ContractView] Payment info received:', response);

      if (!response || !response.paymentInfo) {
        throw new Error('백엔드로부터 올바른 결제 정보를 받지 못했습니다.');
      }

      // 2. 토스페이먼츠 결제창 호출
      const tossClientKey =
        import.meta.env.VITE_TOSS_CLIENT_KEY || 'test_ck_GePWvyJnrKPJEW605QW18gLzN97E';

      // TossPayments 스크립트 로드 확인
      if (!window.TossPayments) {
        throw new Error('Toss Payments SDK가 로드되지 않았습니다.');
      }

      const tossPayments = window.TossPayments(tossClientKey);

      if (!tossPayments || typeof tossPayments.requestPayment !== 'function') {
        throw new Error('Toss Payments SDK가 제대로 로드되지 않았습니다.');
      }

      // 실제 paymentInfo로 결제창 호출
      console.log('[ContractView] Opening payment window with:', response.paymentInfo);

      tossPayments.requestPayment('카드', {
        amount: response.paymentInfo.amount,
        orderId: response.paymentInfo.orderId,
        orderName: response.paymentInfo.productName,
        customerName: response.paymentInfo.customerName,
        successUrl: `${window.location.origin}/payment-success`,
        failUrl: `${window.location.origin}/payment-fail`,
      });
    } catch (err: any) {
      console.error('[ContractView] Payment retry failed:', err);
      console.error('[ContractView] Error response data:', err.response?.data);
      console.error('[ContractView] Error response status:', err.response?.status);
      alert('결제창 호출에 실패했습니다: ' + (err.response?.data?.message || err.message || ''));
    }
  };

  // 최종 서명 성공 시 처리
  const handleFinalizeSuccess = useCallback(
    async (signature: `0x${string}`) => {
      if (!contract) return;

      setIsSubmitting(true);
      try {
        // 1. 계약 체결 및 결제 정보 받기
        const response = await finalizeContract(contract.contractId, {
          leaderSignature: signature,
        });

        console.log('[ContractView] Finalize response:', response);

        if (!response || !response.paymentInfo) {
          throw new Error('백엔드로부터 올바른 결제 정보를 받지 못했습니다.');
        }

        // 2. 토스페이먼츠 결제창 호출
        const tossClientKey =
          import.meta.env.VITE_TOSS_CLIENT_KEY || 'test_ck_GePWvyJnrKPJEW605QW18gLzN97E';

        // TossPayments 스크립트 로드 확인
        if (!window.TossPayments) {
          throw new Error('Toss Payments SDK가 로드되지 않았습니다.');
        }

        const tossPayments = window.TossPayments(tossClientKey);

        if (!tossPayments || typeof tossPayments.requestPayment !== 'function') {
          throw new Error('Toss Payments SDK가 제대로 로드되지 않았습니다.');
        }

        // 결제창 호출
        tossPayments.requestPayment('카드', {
          amount: response.paymentInfo.amount,
          orderId: response.paymentInfo.orderId,
          orderName: response.paymentInfo.productName,
          customerName: response.paymentInfo.customerName,
          successUrl: `${window.location.origin}/payment-success`,
          failUrl: `${window.location.origin}/payment-fail`,
        });
      } catch (err: any) {
        alert('계약 체결 또는 결제창 호출에 실패했습니다: ' + (err.message || ''));
      } finally {
        setIsSubmitting(false);
        setShowAcceptConfirm(false);
      }
    },
    [contract],
  );

  const handleSignError = useCallback((err: Error) => {
    alert(`서명 오류: ${err.message}`);
    setShowAcceptConfirm(false);
  }, []);

  // 리더: 계약 철회
  const handleWithdrawClick = () => {
    setShowWithdrawModal(true);
  };

  const handleWithdrawConfirm = async () => {
    if (!contract) return;

    try {
      console.log('[ContractView] Leader withdrawing contract...');
      await withdrawContract(contract.contractId);
      setShowWithdrawModal(false);
      setShowWithdrawSuccessModal(true);
    } catch (err: any) {
      console.error('[ContractView] Withdraw failed:', err);
      setWithdrawErrorMessage(err.response?.data?.message || '계약 철회에 실패했습니다.');
      setShowWithdrawModal(false);
      setShowWithdrawErrorModal(true);
    }
  };

  const handleWithdrawCancel = () => {
    setShowWithdrawModal(false);
  };

  const handleWithdrawSuccessConfirm = () => {
    setShowWithdrawSuccessModal(false);
    navigate('/leader-project-list');
  };

  const handleWithdrawErrorConfirm = () => {
    setShowWithdrawErrorModal(false);
    setWithdrawErrorMessage('');
  };

  // 계약 취소 요청
  const handleCancelClick = () => {
    setCancelReason('');
    setShowCancelReasonModal(true);
  };

  const handleCancelSubmit = async () => {
    if (!contract) return;

    if (!cancelReason.trim()) {
      alert('취소 사유를 입력해주세요.');
      return;
    }

    try {
      console.log('[ContractView] Canceling contract...');
      await cancelContract(contract.contractId, cancelReason);
      setShowCancelReasonModal(false);
      setShowCancelSuccessModal(true);
    } catch (err: any) {
      console.error('[ContractView] Cancel failed:', err);

      let errorMsg = '계약 취소 요청에 실패했습니다.';

      if (err.response) {
        const { status, data } = err.response;

        switch (status) {
          case 400:
            errorMsg = data?.message || '입력 값이 올바르지 않습니다. 다시 확인해주세요.';
            break;
          case 401:
            errorMsg = '로그인이 만료되었습니다. 다시 로그인해주세요.';
            break;
          case 403:
            errorMsg = '계약 당사자만 취소 요청을 할 수 있습니다.';
            break;
          case 404:
            errorMsg = '계약을 찾을 수 없습니다.';
            break;
          case 409:
            errorMsg = data?.message || '현재 상태에서는 취소 요청을 할 수 없습니다.';
            break;
          case 500:
            errorMsg = '서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
            break;
          default:
            errorMsg = data?.message || errorMsg;
        }
      }

      setCancelErrorMessage(errorMsg);
      setShowCancelReasonModal(false);
      setShowCancelErrorModal(true);
    }
  };

  const handleCancelReasonCancel = () => {
    setShowCancelReasonModal(false);
    setCancelReason('');
  };

  // 리더: 계약서 재작성 (contract-draft 페이지로 이동)
  const handleRedraftContract = () => {
    if (!contract) return;
    // contract-draft 페이지로 이동하면서 계약 정보를 전달
    navigate('/contract-draft', {
      state: {
        mode: 'edit',
        contract: contract,
      },
    });
  };

  // 아티스트: 계약 거절
  const handleArtistDeclineClick = () => {
    setShowArtistDeclineModal(true);
  };

  const handleArtistDeclineConfirm = async () => {
    if (!contract) return;

    try {
      console.log('[ContractView] Artist declining contract...');
      await declineContract(contract.contractId);

      setShowArtistDeclineModal(false);
      setShowArtistDeclineSuccessModal(true);

      // 계약 정보를 새로 불러와서 상태 업데이트
      const updatedContract = await getContractById(contract.contractId);
      setContract(updatedContract);
    } catch (err: any) {
      console.error('[ContractView] Decline failed:', err);
      alert(err.response?.data?.message || '계약 거절에 실패했습니다.');
      setShowArtistDeclineModal(false);
    }
  };

  const handleArtistDeclineCancel = () => {
    setShowArtistDeclineModal(false);
  };

  const handleArtistDeclineSuccessConfirm = () => {
    setShowArtistDeclineSuccessModal(false);
  };

  // NFT 블록체인 탐색기에서 보기
  const handleViewNFTExplorer = () => {
    if (!contract) return;

    // NFT 정보가 있는지 체크
    if (!contract.nftInfo) {
      alert('NFT가 아직 발행되지 않았습니다.');
      return;
    }

    // explorerUrl이 있는지 체크
    if (!contract.nftInfo.explorerUrl) {
      alert('블록체인 탐색기 URL을 찾을 수 없습니다.');
      return;
    }

    // 새 창에서 NFT 탐색기 열기
    window.open(contract.nftInfo.explorerUrl, '_blank', 'noopener,noreferrer');
  };

  // 아티스트: 계약 수락 (서명)
  const handleArtistAcceptClick = () => {
    setShowArtistAcceptModal(true);
  };

  const handleArtistSignSuccess = useCallback(
    async (signature: `0x${string}`) => {
      if (!contract) return;

      setIsSubmitting(true);
      try {
        console.log('[ContractView] Artist signing contract...');
        const response = await acceptContract(contract.contractId, signature);

        console.log('[ContractView] Sign response:', response);

        alert('계약서에 서명이 완료되었습니다. 리더가 최종 수락 시 계약이 체결됩니다.');
        setShowArtistAcceptModal(false);

        // 계약 정보 새로고침
        const updatedContract = await getContractById(contract.contractId);
        setContract(updatedContract);
      } catch (err: any) {
        console.error('[ContractView] Artist sign failed:', err);
        alert(err.response?.data?.message || '서명에 실패했습니다.');
      } finally {
        setIsSubmitting(false);
        setShowArtistAcceptModal(false);
      }
    },
    [contract],
  );

  const handleArtistSignError = useCallback((err: Error) => {
    alert(`서명 오류: ${err.message}`);
    setShowArtistAcceptModal(false);
  }, []);

  const handleArtistAcceptCancel = () => {
    setShowArtistAcceptModal(false);
  };

  const handleRejectClick = () => {
    // 계약 철회 모달 표시 (ARTIST_SIGNED, PAYMENT_PENDING 상태에서 사용)
    setShowWithdrawModal(true);
  };

  // 날짜 포맷팅
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date
      .toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
      .replace(/\. /g, '.')
      .replace(/\.$/, '');
  };

  // 금액 포맷팅
  const formatAmount = (amount: number) => {
    return amount.toLocaleString('ko-KR');
  };

  // 로딩 상태
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-moas-white">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-moas-main border-t-transparent" />
          <p className="font-pretendard text-sm text-moas-gray-7">계약서를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  // 에러 상태
  if (error || !contract) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-moas-white">
        <div className="flex flex-col items-center gap-6 rounded-3xl bg-white p-12 shadow-lg">
          <AlertCircle className="h-16 w-16 text-moas-artist" />
          <h2 className="font-pretendard text-2xl font-bold text-moas-text">
            {error || '계약서를 찾을 수 없습니다'}
          </h2>
          <Button onClick={handleBack} variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            돌아가기
          </Button>
        </div>
      </div>
    );
  }

  // 상태 배지 스타일
  const getStatusStyle = () => {
    switch (contract.status) {
      case 'PENDING':
        return { label: '계약 제안', className: 'bg-[#E5F8FF] text-[#47B8E0] border-[#E5F8FF]' };
      case 'DECLINED':
        // 아티스트 입장: "거절 제안", 리더 입장: "거절 제안"
        return { label: '거절 제안', className: 'bg-[#FFEFEF] text-[#E91A27] border-[#FFEFEF]' };
      case 'WITHDRAWN':
        return { label: '거절됨', className: 'bg-[#FFEFEF] text-[#E91A27] border-[#FFEFEF]' };
      case 'ACCEPTED':
        return { label: '수락됨', className: 'bg-[#E4FFFA] text-[#258E93] border-[#E4FFFA]' };
      case 'ARTIST_SIGNED':
        // 리더 입장: "수락됨", 아티스트 입장: "서명 완료"
        if (currentUserId === contract.leader.userId) {
          return { label: '수락됨', className: 'bg-[#FFF9E6] text-[#FFA940] border-[#FFF9E6]' };
        } else {
          return {
            label: '계약서 제안중',
            className: 'bg-[#FFF9E6] text-[#FFA940] border-[#FFF9E6]',
          };
        }
      case 'PAYMENT_PENDING':
        // 리더 입장: "결제 대기", 아티스트 입장: "서명"
        if (currentUserId === contract.leader.userId) {
          return { label: '결제 대기', className: 'bg-[#F8F8FF] text-[#7444E3] border-[#F8F8FF]' };
        } else {
          return { label: '서명', className: 'bg-[#F8F8FF] text-[#7444E3] border-[#F8F8FF]' };
        }
      case 'PAYMENT_COMPLETED':
        return { label: '계약 체결', className: 'bg-[#E4FFFA] text-[#258E93] border-[#E4FFFA]' };
      case 'COMPLETED':
        return { label: '정산 완료', className: 'bg-[#F8F8FF] text-[#7444E3] border-[#F8F8FF]' };
      case 'CANCELLATION_REQUESTED':
        return {
          label: '계약 파기 대기 중',
          className: 'bg-[#FFF9E6] text-[#FFA940] border-[#FFF9E6]',
        };
      case 'CANCELED':
        return { label: '파기된 계약', className: 'bg-[#F5F5F5] text-[#666666] border-[#F5F5F5]' };
      case 'REJECTED':
        return { label: '거절됨', className: 'bg-[#FFEFEF] text-[#E91A27] border-[#FFEFEF]' };
      case 'SETTLED':
        return { label: '정산 완료', className: 'bg-[#FFF9E5] text-[#FFC952] border-[#FFF9E5]' };
      default:
        return { label: '알 수 없음', className: 'bg-[#F5F5F5] text-[#666666] border-[#F5F5F5]' };
    }
  };

  const statusStyle = getStatusStyle();

  return (
    <div className="min-h-screen font-pretendard">
      <div className="mx-auto max-w-[1200px] px-8 py-8">
        {/* 헤더 */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={handleBack}
              className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-moas-gray-1"
            >
              <ArrowLeft className="h-6 w-6 text-moas-text" />
            </button>
            <h1 className="text-[32px] font-bold leading-none text-moas-text">계약서 상세</h1>
          </div>

          {/* 액션 버튼들 */}
          <div className="flex items-center gap-3">
            <Button onClick={handleChat} variant="outline" className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4" />
              채팅하기
            </Button>
            <Button
              onClick={handleDownloadContract}
              className="flex items-center gap-2 bg-moas-main text-moas-text hover:bg-moas-main/90"
            >
              <Download className="h-4 w-4" />
              계약서 다운로드
            </Button>
          </div>
        </div>

        {/* 메인 레이아웃: 왼쪽 NFT 카드 + 오른쪽 정보 */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[400px_1fr]">
          {/* 왼쪽: NFT 카드 */}
          <div className="flex justify-center lg:justify-start">
            <div className="w-full max-w-[400px]">
              <NFTCard contract={contract} />
            </div>
          </div>

          {/* 오른쪽: 계약 정보 */}
          <div className="space-y-6">
            {/* 정산 대기 섹션 */}
            <div className="rounded-2xl bg-white p-6 shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <Badge className={statusStyle.className}>{statusStyle.label}</Badge>
              </div>

              {/* 프로젝트명 */}
              <div className="mb-6">
                <h3 className="mb-2 text-2xl font-bold text-moas-text">{contract.project.title}</h3>
                <p className="text-base text-moas-gray-7">
                  프로젝트 리더: {contract.leader.nickname}
                </p>
                <p className="text-base text-moas-gray-7">아티스트: {contract.artist.nickname}</p>
              </div>

              {/* 금액 및 기간 정보 */}
              <div className="space-y-4">
                <div>
                  <div className="mb-1 text-sm text-moas-gray-6">계약금</div>
                  <div className="text-2xl font-bold text-moas-text">
                    {formatAmount(contract.totalAmount)}원
                    <span className="ml-2 text-base font-normal text-moas-gray-6">
                      (수수료 5% 포함)
                    </span>
                  </div>
                </div>

                <div>
                  <div className="mb-1 text-sm text-moas-gray-6">계약 기간</div>
                  <div className="text-base font-semibold text-moas-text">
                    {formatDate(contract.startAt)} ~ {formatDate(contract.endAt)}
                  </div>
                </div>

                {/* 스마트 컨트랙트 주소 */}
                {contract.nftInfo && (
                  <div>
                    <div className="mb-1 text-sm text-moas-gray-6">
                      NFT 토큰 ID: #{contract.nftInfo.tokenId}
                    </div>
                    <div className="mb-1 text-sm text-moas-gray-6">
                      Transaction Hash: {contract.nftInfo.mintTxHash}
                    </div>

                    <button
                      onClick={handleViewNFTExplorer}
                      className="text-sm text-moas-leader hover:underline"
                    >
                      블록체인 탐색기에서 보기
                    </button>
                  </div>
                )}
              </div>

              {/* 버튼 */}
              <div className="mt-6 flex gap-3">
                {/* 아티스트용 UI */}
                {currentUserId === contract.artist.userId && currentUserRole === 'ARTIST' && (
                  <>
                    {contract.status === 'PENDING' && (
                      <>
                        <button
                          onClick={handleArtistDeclineClick}
                          className="flex-1 rounded-lg border-2 border-moas-gray-2 bg-white px-6 py-3 text-base font-bold text-moas-text transition-colors hover:bg-moas-gray-1"
                        >
                          계약 거절
                        </button>
                        <button
                          onClick={handleArtistAcceptClick}
                          className="flex-1 rounded-lg bg-moas-text px-6 py-3 text-base font-bold text-white transition-opacity hover:opacity-90"
                        >
                          계약 수락
                        </button>
                      </>
                    )}

                    {contract.status === 'DECLINED' && (
                      <button
                        disabled
                        className="flex flex-1 items-center justify-center gap-2 cursor-not-allowed rounded-lg bg-moas-gray-3 px-6 py-3 text-base font-bold text-moas-gray-5 opacity-60"
                      >
                        <Hourglass className="h-5 w-5" />
                        리더 응답 대기중
                      </button>
                    )}

                    {contract.status === 'ARTIST_SIGNED' && (
                      <button
                        disabled
                        className="flex flex-1 items-center justify-center gap-2 cursor-not-allowed rounded-lg bg-moas-gray-3 px-6 py-3 text-base font-bold text-moas-gray-5 opacity-60"
                      >
                        <Hourglass className="h-5 w-5" />
                        리더 응답 대기중
                      </button>
                    )}

                    {contract.status === 'PAYMENT_PENDING' && (
                      <button
                        disabled
                        className="flex flex-1 items-center justify-center gap-2 cursor-not-allowed rounded-lg bg-moas-gray-3 px-6 py-3 text-base font-bold text-moas-gray-5 opacity-60"
                      >
                        <Hourglass className="h-5 w-5" />
                        리더 응답 대기중
                      </button>
                    )}

                    {contract.status === 'PAYMENT_COMPLETED' && (
                      <button
                        onClick={handleCancelClick}
                        className="flex-1 rounded-lg border-2 border-moas-error bg-white px-6 py-3 text-base font-bold text-moas-error transition-colors hover:bg-red-50"
                      >
                        계약 취소 요청
                      </button>
                    )}
                  </>
                )}

                {/* 리더용 UI */}
                {currentUserId === contract.leader.userId && currentUserRole === 'LEADER' && (
                  <>
                    {contract.status === 'PENDING' && (
                      <>
                        <button
                          onClick={handleWithdrawClick}
                          className="flex-1 rounded-lg border-2 border-moas-gray-2 bg-white px-6 py-3 text-base font-bold text-moas-text transition-colors hover:bg-moas-gray-1"
                        >
                          계약 철회
                        </button>
                        <button
                          disabled
                          className="flex-1 cursor-not-allowed rounded-lg bg-moas-gray-3 px-6 py-3 text-base font-bold text-moas-gray-5 opacity-60"
                        >
                          아티스트 응답 대기중
                        </button>
                      </>
                    )}

                    {contract.status === 'DECLINED' && (
                      <>
                        <button
                          onClick={handleWithdrawClick}
                          className="flex-1 rounded-lg border-2 border-moas-gray-2 bg-white px-6 py-3 text-base font-bold text-moas-text transition-colors hover:bg-moas-gray-1"
                        >
                          계약 철회
                        </button>
                        <button
                          onClick={handleRedraftContract}
                          className="flex-1 rounded-lg bg-moas-text px-6 py-3 text-base font-bold text-white transition-opacity hover:opacity-90"
                        >
                          계약서 재작성
                        </button>
                      </>
                    )}

                    {contract.status === 'ARTIST_SIGNED' && (
                      <>
                        <button
                          onClick={handleRejectClick}
                          className="flex-1 rounded-lg border-2 border-moas-gray-2 bg-white px-6 py-3 text-base font-bold text-moas-text transition-colors hover:bg-moas-gray-1"
                        >
                          계약 철회
                        </button>
                        <button
                          onClick={handleAcceptClick}
                          className="flex-1 rounded-lg bg-moas-text px-6 py-3 text-base font-bold text-white transition-opacity hover:opacity-90"
                        >
                          최종 수락
                        </button>
                      </>
                    )}

                    {contract.status === 'PAYMENT_PENDING' && (
                      <>
                        <button
                          onClick={handleRejectClick}
                          className="flex-1 rounded-lg border-2 border-moas-gray-2 bg-white px-6 py-3 text-base font-bold text-moas-text transition-colors hover:bg-moas-gray-1"
                        >
                          계약 철회
                        </button>
                        <button
                          onClick={handleRetryPayment}
                          className="flex-1 rounded-lg bg-moas-main px-6 py-3 text-base font-bold text-moas-text transition-opacity hover:opacity-90"
                        >
                          예산 선결제
                        </button>
                      </>
                    )}

                    {contract.status === 'PAYMENT_COMPLETED' && (
                      <>
                        <button
                          onClick={handleCancelClick}
                          className="flex-1 rounded-lg border-2 border-moas-error bg-white px-6 py-3 text-base font-bold text-moas-error transition-colors hover:bg-red-50"
                        >
                          계약 취소 요청
                        </button>
                        <button
                          onClick={handleSettlementClick}
                          className="flex-1 rounded-lg bg-moas-text px-6 py-3 text-base font-bold text-white transition-opacity hover:opacity-90"
                        >
                          정산하기
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* 채팅 아이콘 */}
            <div className="flex justify-end">
              <button
                onClick={handleChat}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-moas-text text-white shadow-lg transition-transform hover:scale-110"
              >
                <MessageCircle className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>

        {/* 프로젝트 상세 설명 */}
        <div className="mt-8 rounded-2xl bg-moas-gray-1 p-8">
          <h3 className="mb-4 text-xl font-bold text-moas-text"> 계약 상세 설명</h3>
          <p className="whitespace-pre-wrap text-base leading-relaxed text-moas-gray-8">
            {contract.description}
          </p>
        </div>

        {/* 블록체인 인증 정보 (NFT가 발행된 경우만) */}
        {/* {contract.nftInfo && (
          <div className="mt-6 rounded-2xl bg-white p-8 shadow-md">
            <h3 className="mb-6 flex items-center gap-2 text-xl font-bold text-moas-text">
              <span>🔗</span>
              블록체인 인증 정보
            </h3>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <div className="mb-2 text-sm text-moas-gray-6">Token ID</div>
                <div className="break-all rounded-xl bg-moas-gray-1 px-4 py-3 font-mono text-sm text-moas-text">
                  {contract.nftInfo.tokenId}
                </div>
              </div>
              <div>
                <div className="mb-2 text-sm text-moas-gray-6">Mint Transaction Hash</div>
                <div className="break-all rounded-xl bg-moas-gray-1 px-4 py-3 font-mono text-sm text-moas-text">
                  {contract.nftInfo.mintTxHash}
                </div>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-6">
              <div>
                <div className="mb-1 text-sm text-moas-gray-6">Network</div>
                <div className="text-base font-semibold text-moas-text">Polygon Mumbai</div>
              </div>
              <div>
                <div className="mb-1 text-sm text-moas-gray-6">Minted At</div>
                <div className="text-base font-semibold text-moas-text">
                  {formatDate(contract.createdAt)}
                </div>
              </div>
            </div>
            <div className="mt-6">
              <button
                onClick={handleViewNFTExplorer}
                className="inline-flex items-center gap-2 text-moas-leader hover:underline"
              >
                블록체인 탐색기에서 확인하기
                <ExternalLink className="h-4 w-4" />
              </button>
            </div>
          </div>
        )} */}
      </div>

      {/* 정산 확인 모달 */}
      {showSettlementConfirm && (
        <ConfirmModal
          title="정산하기"
          message="정산하시겠습니까?"
          confirmText="예"
          cancelText="아니오"
          onConfirm={handleSettlementConfirm}
          onCancel={handleSettlementCancel}
        />
      )}

      {/* 계약 수락 및 최종 서명 모달 */}
      {showAcceptConfirm && contract && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          {isCheckingSignature ? (
            <div className="rounded-2xl bg-white p-8 shadow-xl">
              <div className="py-8 text-center">
                <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-moas-main border-t-transparent" />
                <p className="text-sm text-moas-gray-7">아티스트 서명 확인 중...</p>
              </div>
            </div>
          ) : !hasArtistSignature ? (
            <div className="rounded-2xl bg-white p-8 shadow-xl">
              <h2 className="mb-4 text-xl font-bold text-moas-text">최종 서명 및 결제</h2>
              <div className="space-y-4">
                <p className="text-sm text-moas-artist">
                  ⚠️ 아티스트의 서명이 확인되지 않았습니다. 아티스트가 먼저 계약서에 서명해야
                  합니다.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={handleAcceptCancel}
                    className="flex-1 rounded-lg border-2 border-moas-gray-2 bg-white px-6 py-3 text-base font-bold text-moas-text transition-colors hover:bg-moas-gray-1"
                  >
                    닫기
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex w-full max-w-5xl gap-6 rounded-2xl bg-white p-8 shadow-xl">
              {/* 왼쪽: 로티 애니메이션 */}
              <div className="flex w-2/5 flex-col items-center justify-between">
                <div className="flex flex-col items-center">
                  <Lottie
                    loop
                    animationData={leaderSignAnimation}
                    play
                    style={{ width: 300, height: 300 }}
                  />
                  <h2 className="mb-4 mt-4 text-2xl font-bold text-moas-text">최종 서명 및 결제</h2>

                  <div className="mb-4 rounded-lg bg-green-50 p-3">
                    <p className="text-center text-sm font-semibold text-green-700">
                      ✓ 아티스트 서명 확인 완료
                    </p>
                  </div>

                  <p className="mb-4 text-center text-sm text-moas-gray-7">
                    계약이 체결되면 수정할 수 없습니다.
                    <br />
                    최종 승인 이후 계약 해지 요청 시 패널티가 주어질 수 있습니다.
                  </p>
                  <p className="text-center text-xs text-moas-gray-6">
                    "최종 서명하기" 버튼을 클릭하면 지갑 연결 팝업이 나타납니다. 서명 후 자동으로
                    결제 페이지로 이동합니다.
                  </p>
                </div>

                <div className="mt-6 flex w-full gap-3">
                  <button
                    onClick={handleAcceptCancel}
                    disabled={isSubmitting}
                    className="flex-1 rounded-lg border-2 border-moas-gray-2 bg-white px-6 py-3 text-base font-bold text-moas-text transition-colors hover:bg-moas-gray-1 disabled:opacity-60"
                  >
                    취소
                  </button>
                  <Eip712Signer
                    contractId={contract.contractId}
                    buttonText="최종 서명하기"
                    onSignSuccess={handleFinalizeSuccess}
                    onSignError={handleSignError}
                    disabled={isSubmitting}
                    className="flex-1 rounded-lg bg-moas-text px-6 py-3 text-base font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>

              {/* 오른쪽: 계약서 상세 내용 */}
              <div className="w-3/5 max-h-[600px] overflow-y-auto rounded-lg border-2 border-moas-gray-2 p-6">
                <h3 className="mb-4 text-xl font-bold text-moas-text">계약서 상세 내용</h3>

                <div className="space-y-4">
                  {/* 계약명 */}
                  <div>
                    <p className="text-sm font-semibold text-moas-gray-7">계약명</p>
                    <p className="text-base text-moas-text">{contract.title}</p>
                  </div>

                  {/* 프로젝트 정보 */}
                  <div>
                    <p className="text-sm font-semibold text-moas-gray-7">프로젝트</p>
                    <p className="text-base text-moas-text">{contract.project.title}</p>
                    <p className="text-sm text-moas-gray-6">
                      {contract.project.categoryName} · {contract.project.positionName}
                    </p>
                  </div>

                  {/* 금액 */}
                  <div>
                    <p className="text-sm font-semibold text-moas-gray-7">계약 금액</p>
                    <p className="text-lg font-bold text-moas-main">
                      {formatAmount(contract.totalAmount)}원
                    </p>
                  </div>

                  {/* 계약 기간 */}
                  <div>
                    <p className="text-sm font-semibold text-moas-gray-7">계약 기간</p>
                    <p className="text-base text-moas-text">
                      {formatDate(contract.startAt)} ~ {formatDate(contract.endAt)}
                    </p>
                  </div>

                  {/* 상세 내용 */}
                  {contract.description && (
                    <div>
                      <p className="text-sm font-semibold text-moas-gray-7">상세 내용</p>
                      <p className="whitespace-pre-wrap text-sm text-moas-text">
                        {contract.description}
                      </p>
                    </div>
                  )}

                  {/* 당사자 정보 */}
                  <div className="rounded-lg bg-moas-gray-1 p-4">
                    <p className="mb-2 text-sm font-semibold text-moas-text">계약 당사자</p>
                    <p className="text-sm text-moas-gray-7">리더: {contract.leader.nickname}</p>
                    <p className="text-sm text-moas-gray-7">아티스트: {contract.artist.nickname}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 리더: 계약 철회 모달 */}
      {showWithdrawModal && (
        <ConfirmModal
          title="계약 철회"
          message="계약 제안을 철회하시겠습니까? 철회된 계약은 복구할 수 없습니다."
          confirmText="철회"
          cancelText="취소"
          type="danger"
          onConfirm={handleWithdrawConfirm}
          onCancel={handleWithdrawCancel}
        />
      )}

      {/* 리더: 계약 철회 완료 모달 */}
      {showWithdrawSuccessModal && (
        <ConfirmModal
          title="계약 철회 완료"
          message="계약 제안이 철회되었습니다."
          confirmText="확인"
          type="info"
          onConfirm={handleWithdrawSuccessConfirm}
        />
      )}

      {/* 리더: 계약 철회 실패 모달 */}
      {showWithdrawErrorModal && (
        <ConfirmModal
          title="계약 철회 실패"
          message={withdrawErrorMessage}
          confirmText="확인"
          type="danger"
          onConfirm={handleWithdrawErrorConfirm}
        />
      )}

      {/* 아티스트: 계약 거절 모달 */}
      {showArtistDeclineModal && (
        <ConfirmModal
          title="계약 거절"
          message="계약을 거절하시겠습니까?"
          confirmText="예"
          cancelText="아니오"
          type="danger"
          onConfirm={handleArtistDeclineConfirm}
          onCancel={handleArtistDeclineCancel}
        />
      )}

      {/* 아티스트: 계약 거절 완료 모달 */}
      {showArtistDeclineSuccessModal && (
        <ConfirmModal
          message="계약이 거절되었습니다."
          confirmText="확인"
          type="info"
          onConfirm={handleArtistDeclineSuccessConfirm}
        />
      )}

      {/* 아티스트: 계약 서명 모달 */}
      {showArtistAcceptModal && contract && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="flex w-full max-w-5xl gap-6 rounded-2xl bg-white p-8 shadow-xl">
            {/* 왼쪽: 로티 애니메이션 */}
            <div className="flex w-2/5 flex-col items-center justify-between">
              <div className="flex flex-col items-center">
                <h2 className="mb-4 mt-4 text-4xl font-bold text-moas-text">계약서 서명</h2>
                <div className="overflow-hidden" style={{ width: 400, height: 400 }}>
                  <div style={{ transform: 'translateY(-80px) translateX(-140px)' }}>
                    <Lottie
                      loop
                      animationData={artistSignAnimation}
                      play
                      style={{ width: 700, height: 700 }}
                    />
                  </div>
                </div>
                <p className="mb-4 text-center text-sm text-moas-gray-7">
                  계약에 서명하면 수정할 수 없습니다.
                  <br />
                  계약 내용을 다시 한 번 확인해 주세요.
                </p>
                <p className="text-center text-xs text-moas-gray-6">
                  "서명하기" 버튼을 클릭하면 지갑 연결 팝업이 나타납니다. 서명 후 리더의 최종 수락을
                  기다려야 합니다.
                </p>
              </div>

              <div className="mt-6 flex w-full gap-3">
                <button
                  onClick={handleArtistAcceptCancel}
                  disabled={isSubmitting}
                  className="flex-1 rounded-lg border-2 border-moas-gray-2 bg-white px-6 py-3 text-base font-bold text-moas-text transition-colors hover:bg-moas-gray-1 disabled:opacity-60"
                >
                  취소
                </button>
                <Eip712Signer
                  contractId={contract.contractId}
                  buttonText="서명하기"
                  onSignSuccess={handleArtistSignSuccess}
                  onSignError={handleArtistSignError}
                  disabled={isSubmitting}
                  className="flex-1 rounded-lg bg-moas-text px-6 py-3 text-base font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
            </div>

            {/* 오른쪽: 계약서 상세 내용 */}
            <div className="w-3/5 max-h-[600px] overflow-y-auto rounded-lg border-2 border-moas-gray-2 p-6">
              <h3 className="mb-4 text-xl font-bold text-moas-text">계약서 상세 내용</h3>

              <div className="space-y-4">
                {/* 계약명 */}
                <div>
                  <p className="text-sm font-semibold text-moas-gray-7">계약명</p>
                  <p className="text-base text-moas-text">{contract.title}</p>
                </div>

                {/* 프로젝트 정보 */}
                <div>
                  <p className="text-sm font-semibold text-moas-gray-7">프로젝트</p>
                  <p className="text-base text-moas-text">{contract.project.title}</p>
                  <p className="text-sm text-moas-gray-6">
                    {contract.project.categoryName} · {contract.project.positionName}
                  </p>
                </div>

                {/* 금액 */}
                <div>
                  <p className="text-sm font-semibold text-moas-gray-7">계약 금액</p>
                  <p className="text-lg font-bold text-moas-main">
                    {formatAmount(contract.totalAmount)}원
                  </p>
                </div>

                {/* 계약 기간 */}
                <div>
                  <p className="text-sm font-semibold text-moas-gray-7">계약 기간</p>
                  <p className="text-base text-moas-text">
                    {formatDate(contract.startAt)} ~ {formatDate(contract.endAt)}
                  </p>
                </div>

                {/* 상세 내용 */}
                {contract.description && (
                  <div>
                    <p className="text-sm font-semibold text-moas-gray-7">상세 내용</p>
                    <p className="whitespace-pre-wrap text-sm text-moas-text">
                      {contract.description}
                    </p>
                  </div>
                )}

                {/* 당사자 정보 */}
                <div className="rounded-lg bg-moas-gray-1 p-4">
                  <p className="mb-2 text-sm font-semibold text-moas-text">계약 당사자</p>
                  <p className="text-sm text-moas-gray-7">리더: {contract.leader.nickname}</p>
                  <p className="text-sm text-moas-gray-7">아티스트: {contract.artist.nickname}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 리뷰 작성 모달 */}
      {showReviewModal && contract && (
        <ReviewModal
          revieweeName={
            currentUserId === contract.leader.userId
              ? contract.artist.nickname
              : contract.leader.nickname
          }
          revieweeRole={currentUserId === contract.leader.userId ? '아티스트' : '리더'}
          onSubmit={handleReviewSubmit}
          onCancel={handleReviewCancel}
        />
      )}

      {/* 계약 취소 사유 입력 모달 */}
      {showCancelReasonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-8 shadow-xl">
            <h2 className="mb-1 text-3xl font-bold text-moas-text">계약 취소 요청</h2>

            <div className="space-y-4">
              <p className="text-sm text-moas-gray-7">
                계약 취소 요청 사유를 입력해주세요. 관리자의 검토 후 최종 취소 여부가 결정됩니다.
              </p>

              {/* 환불 및 플랫폼 수수료 안내 */}
              <div className="rounded-lg bg-moas-gray-1 p-4">
                <h3 className="mb-2 text-sm font-bold text-moas-text">
                  환불 및 플랫폼 수수료 안내
                </h3>
                <ul className="space-y-1 text-sm text-moas-gray-7">
                  <li className="flex gap-2">
                    <span className="font-semibold text-moas-text">•</span>
                    <div>
                      <span className="font-semibold text-moas-text">계약 진행 전:</span> 플랫폼
                      수수료 없이 전액 환불됩니다.
                    </div>
                  </li>
                  <li className="flex gap-2">
                    <span className="font-semibold text-moas-text">•</span>
                    <div>
                      <span className="font-semibold text-moas-text">계약 진행 중:</span> 플랫폼
                      수수료가 부과되며, 이를 제외한 잔여 금액이 환불됩니다. 환불금 배분은 관리자가
                      별도 비율을 기입하지 않을 경우, 계약 기간을 기준으로 일할 계산되어 지급됩니다.
                    </div>
                  </li>
                </ul>
              </div>

              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="취소 사유를 입력하세요"
                className="w-full rounded-lg border-2 border-moas-gray-3 p-3 text-sm focus:border-moas-main focus:outline-none"
                rows={10}
              />

              <div className="flex gap-3">
                <button
                  onClick={handleCancelReasonCancel}
                  className="flex-1 rounded-lg border-2 border-moas-gray-2 bg-white px-6 py-3 text-base font-bold text-moas-text transition-colors hover:bg-moas-gray-1"
                >
                  닫기
                </button>
                <button
                  onClick={handleCancelSubmit}
                  className="flex-1 rounded-lg bg-moas-error px-6 py-3 text-base font-bold text-white transition-opacity hover:opacity-90"
                >
                  취소 요청
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 계약 취소 요청 성공 모달 */}
      {showCancelSuccessModal && (
        <ConfirmModal
          message="계약 취소 요청이 접수되었습니다. "
          confirmText="확인"
          type="info"
          onConfirm={() => {
            setShowCancelSuccessModal(false);
            fetchContract();
          }}
        />
      )}

      {/* 계약 취소 요청 실패 모달 */}
      {showCancelErrorModal && (
        <ConfirmModal
          message={cancelErrorMessage}
          confirmText="확인"
          type="danger"
          onConfirm={() => setShowCancelErrorModal(false)}
        />
      )}

      {/* 정산 완료 모달 */}
      {showSettlementSuccessModal && (
        <ConfirmModal
          message="정산이 완료되었습니다."
          confirmText="리뷰 남기기"
          cancelText="닫기"
          onConfirm={handleSettlementSuccessReview}
          onCancel={handleSettlementSuccessClose}
        />
      )}

      {/* 리뷰 작성 완료 모달 */}
      {showReviewSuccessModal && (
        <ConfirmModal
          message="리뷰가 작성되었습니다."
          confirmText="확인"
          onConfirm={handleReviewSuccessConfirm}
        />
      )}
    </div>
  );
}
