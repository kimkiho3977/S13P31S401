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

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, MessageCircle, AlertCircle, ExternalLink } from 'lucide-react';
import type { Contract } from '@/types/contract';
import { NFTCard } from './components/NFTCard';
import { ReviewModal } from './components/ReviewModal';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

// TODO: API 연동 시 제거할 더미 데이터
const DUMMY_CONTRACTS: Contract[] = [
  {
    contractId: 105,
    title: '알파 프로젝트 UI/UX 디자인 계약',
    description:
      '프로젝트 기간 동안 주 2회 오프라인 미팅이 필요하며, 최종 결과물은 Figma 파일로 전달합니다. 디자인 시스템 구축, 와이어프레임 제작, 프로토타입 개발, 사용자 테스트를 포함합니다.프로젝트 기간 동안 주 2회 오프라인 미팅이 필요하며, 최종 결과물은 Figma 파일로 전달합니다. 디자인 시스템 구축, 와이어프레임 제작, 프로토타입 개발, 사용자 테스트를 포함합니다.프로젝트 기간 동안 주 2회 오프라인 미팅이 필요하며, 최종 결과물은 Figma 파일로 전달합니다. 디자인 시스템 구축, 와이어프레임 제작, 프로토타입 개발, 사용자 테스트를 포함합니다.프로젝트 기간 동안 주 2회 오프라인 미팅이 필요하며, 최종 결과물은 Figma 파일로 전달합니다. 디자인 시스템 구축, 와이어프레임 제작, 프로토타입 개발, 사용자 테스트를 포함합니다.프로젝트 기간 동안 주 2회 오프라인 미팅이 필요하며, 최종 결과물은 Figma 파일로 전달합니다. 디자인 시스템 구축, 와이어프레임 제작, 프로토타입 개발, 사용자 테스트를 포함합니다.프로젝트 기간 동안 주 2회 오프라인 미팅이 필요하며, 최종 결과물은 Figma 파일로 전달합니다. 디자인 시스템 구축, 와이어프레임 제작, 프로토타입 개발, 사용자 테스트를 포함합니다.프로젝트 기간 동안 주 2회 오프라인 미팅이 필요하며, 최종 결과물은 Figma 파일로 전달합니다. 디자인 시스템 구축, 와이어프레임 제작, 프로토타입 개발, 사용자 테스트를 포함합니다.프로젝트 기간 동안 주 2회 오프라인 미팅이 필요하며, 최종 결과물은 Figma 파일로 전달합니다. 디자인 시스템 구축, 와이어프레임 제작, 프로토타입 개발, 사용자 테스트를 포함합니다.프로젝트 기간 동안 주 2회 오프라인 미팅이 필요하며, 최종 결과물은 Figma 파일로 전달합니다. 디자인 시스템 구축, 와이어프레임 제작, 프로토타입 개발, 사용자 테스트를 포함합니다.',
    startAt: '2023-11-15T09:00:00Z',
    endAt: '2024-02-15T18:00:00Z',
    totalAmount: 5000000,
    status: 'ACCEPTED',
    createdAt: '2023-10-28T10:00:00Z',
    project: {
      projectId: 12,
      title: '알파 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 22,
      nickname: '개발자박',
    },
    nftInfo: {
      tokenId: '0x1234...cdef',
      mintTxHash: '0x123abc456def789012345678901234567890abcd',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xabc.../101',
    },
  },
  {
    contractId: 106,
    title: '여름 앨범 작곡 계약서',
    description:
      '총 5곡의 작곡 및 편곡 작업을 진행합니다. 데모 트랙 제작 후 피드백 반영하여 최종 음원을 납품합니다. 주 1회 진행 상황을 공유하며, 저작권은 양측이 공동 소유합니다.',
    startAt: '2025-06-01T09:00:00Z',
    endAt: '2025-08-31T18:00:00Z',
    totalAmount: 2500000,
    status: 'ACCEPTED',
    createdAt: '2025-05-26T10:00:00Z',
    project: {
      projectId: 15,
      title: '함께 만드는 여름 게릴 앨범',
    },
    leader: {
      userId: 8,
      nickname: '프로젝트리더김',
    },
    artist: {
      userId: 33,
      nickname: '작곡가박',
    },
    nftInfo: {
      tokenId: '0x2345...def1',
      mintTxHash: '0xabcd1234567890abcdef1234567890abcdef1234',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xdef.../106',
    },
  },
  {
    contractId: 107,
    title: '친환경 캠페인 디자인 계약서',
    description:
      '친환경 캠페인을 위한 브랜딩 작업입니다. 캠페인 로고 및 CI/BI 디자인, A2 사이즈 포스터 3종, SNS 콘텐츠 템플릿 10종을 제작합니다. 컨셉 시안은 3안을 제시하며, 최종 선택 후 디테일 작업을 진행합니다.',
    startAt: '2025-05-15T09:00:00Z',
    endAt: '2025-07-15T18:00:00Z',
    totalAmount: 3000000,
    status: 'COMPLETED',
    createdAt: '2025-05-11T10:00:00Z',
    project: {
      projectId: 20,
      title: '친환경 캠페인 브랜딩',
    },
    leader: {
      userId: 8,
      nickname: '프로젝트리더김',
    },
    artist: {
      userId: 45,
      nickname: '디자이너이',
    },
    nftInfo: {
      tokenId: '0x3456...ef12',
      mintTxHash: '0xbcde2345678901bcdef2345678901bcdef23456',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xbcd.../107',
    },
  },
  {
    contractId: 108,
    title: '스타트업 데모 영상 제작 계약서',
    description:
      '3분 분량의 제품 소개 영상을 제작합니다. 대표 인터뷰 촬영 및 편집, 모션 그래픽 및 자막 작업을 포함하며, 유튜브용과 SNS용 버전을 별도로 제공합니다. 촬영은 서울 소재 스튜디오에서 진행됩니다.',
    startAt: '2025-04-01T09:00:00Z',
    endAt: '2025-05-31T18:00:00Z',
    totalAmount: 4000000,
    status: 'ACCEPTED',
    createdAt: '2025-03-28T10:00:00Z',
    project: {
      projectId: 25,
      title: '스타트업 피칭 데모 제작',
    },
    leader: {
      userId: 8,
      nickname: '프로젝트리더김',
    },
    artist: {
      userId: 52,
      nickname: '영상감독최',
    },
    nftInfo: {
      tokenId: '0x4567...1234',
      mintTxHash: '0xcdef3456789012cdef3456789012cdef34567890',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xcde.../108',
    },
  },
];

// 프로젝트 카테고리 매핑
const PROJECT_CATEGORIES: Record<number, string> = {
  12: '디자인',
  15: '음악/공연',
  20: '디자인',
  25: '사진/영상/미디어',
};

export default function ContractViewPage() {
  const { contractId } = useParams<{ contractId: string }>();
  const navigate = useNavigate();

  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSettlementConfirm, setShowSettlementConfirm] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    // TODO: API 연동
    // const fetchContract = async () => {
    //   try {
    //     setLoading(true);
    //     const response = await fetch(`/api/contracts/${contractId}`, {
    //       headers: {
    //         Authorization: `Bearer ${getAccessToken()}`,
    //       },
    //     });
    //
    //     if (!response.ok) {
    //       throw new Error('계약서를 불러오는데 실패했습니다.');
    //     }
    //
    //     const data = await response.json();
    //     setContract(data);
    //   } catch (err) {
    //     setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.');
    //   } finally {
    //     setLoading(false);
    //   }
    // };
    //
    // fetchContract();

    // 더미 데이터 사용
    setTimeout(() => {
      const foundContract = DUMMY_CONTRACTS.find(
        (c) => c.contractId.toString() === contractId,
      );

      if (foundContract) {
        setContract(foundContract);
      } else {
        setError('계약서를 찾을 수 없습니다.');
      }
      setLoading(false);
    }, 300);
  }, [contractId]);

  const handleBack = () => {
    navigate(-1);
  };

  const handleDownloadNFT = () => {
    // TODO: NFT 이미지 다운로드 기능 구현
    alert('NFT 이미지를 다운로드합니다.');
  };

  const handleChat = () => {
    // TODO: 채팅 페이지로 이동
    alert('채팅 페이지로 이동합니다.');
  };

  const handleSettlementClick = () => {
    setShowSettlementConfirm(true);
  };

  const handleSettlementConfirm = () => {
    setShowSettlementConfirm(false);
    // TODO: 정산 API 호출
    // 정산 완료 후 리뷰 모달 표시
    setShowReviewModal(true);
  };

  const handleSettlementCancel = () => {
    setShowSettlementConfirm(false);
  };

  const handleReviewSubmit = (rating: number, content: string) => {
    // TODO: 리뷰 API 호출
    console.log('리뷰 제출:', { rating, content });
    setShowReviewModal(false);
    alert('리뷰가 등록되었습니다!');
    // 페이지 이동 또는 상태 업데이트
    navigate('/leader-project-list');
  };

  const handleReviewCancel = () => {
    setShowReviewModal(false);
  };

  // 날짜 포맷팅
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).replace(/\. /g, '.').replace(/\.$/, '');
  };

  // 금액 포맷팅
  const formatAmount = (amount: number) => {
    return amount.toLocaleString('ko-KR');
  };

  // 정산액 계산 (5% 수수료)
  const calculateSettlement = (amount: number) => {
    return Math.floor(amount * 0.95);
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

  const category = PROJECT_CATEGORIES[contract.project.projectId] || '디자인';

  // 상태 배지 스타일
  const getStatusStyle = () => {
    switch (contract.status) {
      case 'ACCEPTED':
        return { label: '진행중', className: 'bg-[#E4FFFA] text-[#258E93] border-[#E4FFFA]' };
      case 'COMPLETED':
        return { label: '완료', className: 'bg-[#F8F8FF] text-[#7444E3] border-[#F8F8FF]' };
      case 'PENDING':
        return { label: '제안됨', className: 'bg-[#E5F8FF] text-[#47B8E0] border-[#E5F8FF]' };
      case 'REJECTED':
        return { label: '거절됨', className: 'bg-[#FFEFEF] text-[#E91A27] border-[#FFEFEF]' };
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
            <Button
              onClick={handleChat}
              variant="outline"
              className="flex items-center gap-2"
            >
              <MessageCircle className="h-4 w-4" />
              채팅하기
            </Button>
            <Button
              onClick={handleDownloadNFT}
              className="flex items-center gap-2 bg-moas-main text-moas-text hover:bg-moas-main/90"
            >
              <Download className="h-4 w-4" />
              NFT 다운로드
            </Button>
          </div>
        </div>

        {/* 메인 레이아웃: 왼쪽 NFT 카드 + 오른쪽 정보 */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[400px_1fr]">
          {/* 왼쪽: NFT 카드 */}
          <div className="flex justify-center lg:justify-start">
            <div className="w-full max-w-[400px]">
              <NFTCard contract={contract} category={category} />
            </div>
          </div>

          {/* 오른쪽: 계약 정보 */}
          <div className="space-y-6">
            {/* 정산 대기 섹션 */}
            <div className="rounded-2xl bg-white p-6 shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-moas-text">정산 대기</h2>
                <Badge className={statusStyle.className}>{statusStyle.label}</Badge>
              </div>

              {/* 프로젝트명 */}
              <div className="mb-6">
                <h3 className="mb-2 text-2xl font-bold text-moas-text">
                  {contract.project.title}
                </h3>
                <p className="text-base text-moas-gray-7">
                  프로젝트 리더: {contract.leader.nickname}
                </p>
                <p className="text-base text-moas-gray-7">
                  아티스트: {contract.artist.nickname}
                </p>
              </div>

              {/* 금액 및 기간 정보 */}
              <div className="space-y-4">
                <div>
                  <div className="mb-1 text-sm text-moas-gray-6">금액</div>
                  <div className="text-2xl font-bold text-moas-text">
                    {formatAmount(contract.totalAmount)}원
                    <span className="ml-2 text-base font-normal text-moas-gray-6">
                      (수수료 5% 포함)
                    </span>
                  </div>
                </div>

                <div>
                  <div className="mb-1 text-sm text-moas-gray-6">기간</div>
                  <div className="text-base font-semibold text-moas-text">
                    {formatDate(contract.startAt)} ~ {formatDate(contract.endAt)}
                  </div>
                </div>

                {/* 스마트 컨트랙트 주소 */}
                {contract.nftInfo && (
                  <div>
                    <div className="mb-1 text-sm text-moas-gray-6">
                      스마트컨트랙트 주소: 0x123 (이런 거 보이나요??)
                    </div>
                    <div className="mb-1 text-sm text-moas-gray-6">
                      NFT 토큰 ID: #{contract.nftInfo.tokenId}
                    </div>
                    <button className="text-sm text-moas-leader hover:underline">
                      블록체인 탐색기에서 보기
                    </button>
                  </div>
                )}
              </div>

              {/* 버튼 */}
              <div className="mt-6 flex gap-3">
                <button className="flex-1 rounded-lg border-2 border-moas-gray-2 bg-white px-6 py-3 text-base font-bold text-moas-text transition-colors hover:bg-moas-gray-1">
                  취소하기
                </button>
                <button
                  onClick={handleSettlementClick}
                  className="flex-1 rounded-lg bg-moas-text px-6 py-3 text-base font-bold text-white transition-opacity hover:opacity-90"
                >
                  정산하기
                </button>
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
          <h3 className="mb-4 text-xl font-bold text-moas-text">프로젝트 상세 설명</h3>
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
              <a
                href={contract.nftInfo.explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-moas-leader hover:underline"
              >
                블록체인 탐색기에서 확인하기
                <ExternalLink className="h-4 w-4" />
              </a>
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

      {/* 리뷰 작성 모달 */}
      {showReviewModal && contract && (
        <ReviewModal
          revieweeName={contract.artist.nickname}
          revieweeRole="아티스트"
          onSubmit={handleReviewSubmit}
          onCancel={handleReviewCancel}
        />
      )}
    </div>
  );
}
