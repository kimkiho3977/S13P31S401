/**
 * NFTCardSimple Component
 *
 * Description:
 * NFT 계약서 카드 - 포켓몬 카드 스타일 (단면 버전)
 * 마우스 호버 시 확대 및 그림자 효과
 * 클릭 시 상세 페이지로 이동
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Contract } from '@/types/contract';
import { CATEGORY_CONFIG } from '@/types/contract';
import projectThumbnailPlaceholder from '@/assets/project-post/project-thumbnail-dummy/thumbnail2.png';

interface NFTCardSimpleProps {
  contract: Contract & { projectThumbnailUrl?: string | null };
}

export function NFTCardSimple({ contract }: NFTCardSimpleProps) {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);

  // contract.project.categoryName 우선 사용, 없으면 '???' 표시
  const categoryName = contract.project.categoryName || '???';
  const categoryConfig = CATEGORY_CONFIG[categoryName] || CATEGORY_CONFIG['디자인'];

  // 프로젝트 썸네일 (API에서 가져온 URL 우선, 없으면 placeholder)
  const projectThumbnail = contract.projectThumbnailUrl || projectThumbnailPlaceholder;

  // 날짜 포맷팅
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}.${month}.${day}`;
  };

  // 금액 포맷팅
  const formatAmount = (amount: number) => {
    return amount.toLocaleString('ko-KR');
  };

  // 수정
  const handleCardClick = () => {
    // 상세 페이지로 이동하면서 썸네일 URL을 state로 전달
    navigate(`/contract/${contract.contractId}`, {
      state: {
        projectThumbnailUrl: contract.projectThumbnailUrl,
        projectTitle: contract.project.title,
      },
    });
  };

  return (
    <div
      className={`cursor-pointer transition-all duration-300 ease-out ${
        isHovered ? 'scale-125 z-50' : 'scale-100 z-0'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick}
    >
      <div
        className={`relative h-[600px] w-full overflow-hidden rounded-2xl transition-shadow duration-300 ${
          isHovered ? 'shadow-2xl' : 'shadow-md'
        }`}
        style={{
          background: `linear-gradient(135deg, ${categoryConfig.color}22 0%, #34314C 100%)`,
        }}
      >
        {/* 홀로그램 효과 - 호버 시에만 표시 */}
        {isHovered && (
          <div
            className="hologram-effect pointer-events-none absolute inset-0 rounded-2xl"
            style={{
              background:
                'linear-gradient(115deg, transparent 0%, rgba(255,255,255,0.15) 25%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0.15) 75%, transparent 100%)',
              backgroundSize: '400% 400%',
            }}
          />
        )}

        {/* 반짝이 파티클 - 호버 시에만 표시 */}
        {isHovered && (
          <>
            <div className="pointer-events-none absolute left-[15%] top-[10%] h-3 w-3 animate-[sparkle_2s_ease-in-out_infinite] rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
            <div className="pointer-events-none absolute right-[20%] top-[30%] h-2.5 w-2.5 animate-[sparkle_2s_ease-in-out_infinite_0.3s] rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
            <div className="pointer-events-none absolute left-[25%] top-[60%] h-3.5 w-3.5 animate-[sparkle_2s_ease-in-out_infinite_0.6s] rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
            <div className="pointer-events-none absolute right-[15%] top-[75%] h-2 w-2 animate-[sparkle_2s_ease-in-out_infinite_0.9s] rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
          </>
        )}

        {/* 카드 내용 */}
        <div className="relative z-10 flex h-full flex-col p-8 text-moas-black">
          {/* 카테고리 배지 */}
          <div
            className="mb-2 inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold"
            style={{ background: categoryConfig.color }}
          >
            {categoryConfig.name}
          </div>

          {/* 프로젝트명 */}
          <h3 className="mb-4 text-xl font-extrabold leading-tight">{contract.project.title}</h3>

          {/* 프로젝트 이미지 */}
          <div className="mb-8">
            <img
              src={projectThumbnail}
              alt="프로젝트 썸네일"
              className="h-48 w-full rounded-xl object-cover shadow-lg"
              onError={(e) => {
                // 이미지 로드 실패 시 placeholder 사용
                e.currentTarget.src = projectThumbnailPlaceholder;
              }}
            />
          </div>

          {/* 참여자 정보 */}
          <div className="mb-8 space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="opacity-70">프로젝트 리더:</span>
              <span className="font-semibold">{contract.leader.nickname}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="opacity-70">아티스트:</span>
              <span className="font-semibold">{contract.artist.nickname}</span>
            </div>
          </div>

          {/* 금액 및 기간 */}
          <div className="mb-8 space-y-4">
            <div>
              <div className="mb-1 text-xs opacity-70">금액</div>
              <div className="text-2xl font-bold">{formatAmount(contract.totalAmount)}원</div>
              <div className="text-xs opacity-70">(수수료 5% 포함)</div>
            </div>

            <div>
              <div className="mb-1 text-xs opacity-70">기간</div>
              <div className="text-base font-semibold">
                {formatDate(contract.startAt)} ~ {formatDate(contract.endAt)}
              </div>
            </div>
          </div>

          {/* NFT 블록체인 정보 */}
          {contract.nftInfo && (
            <div className="mt-auto rounded-2xl bg-white/10 p-5 backdrop-blur-sm">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <span>🔗</span>
                <span>블록체인 인증</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="break-all rounded-lg bg-white/10 px-3 py-2 font-mono leading-relaxed opacity-90">
                  NFT 토큰 ID: #{contract.nftInfo.tokenId}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 애니메이션 스타일 */}
      <style>{`
        @keyframes hologram-sweep {
          0% {
            background-position: 200% center;
          }
          100% {
            background-position: -200% center;
          }
        }

        @keyframes sparkle {
          0%, 100% {
            opacity: 0;
            transform: scale(0);
          }
          50% {
            opacity: 1;
            transform: scale(1);
          }
        }

        .hologram-effect {
          animation: hologram-sweep 3s linear infinite;
          transition: opacity 0.3s ease;
        }
      `}</style>
    </div>
  );
}
