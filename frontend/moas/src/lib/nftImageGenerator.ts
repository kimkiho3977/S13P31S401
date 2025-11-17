/**
 * NFT Image Generator
 *
 * Canvas API를 사용하여 NFT 이미지를 생성하는 유틸리티
 */

import type { Contract } from '@/types/contract';

// 이미지 에셋 경로
import backgroundImg from '@/assets/img/nft/nft_background.png';
import designImg from '@/assets/img/nft/design.png';
import musicImg from '@/assets/img/nft/music.png';
import pictureImg from '@/assets/img/nft/picture.png';
import etcImg from '@/assets/img/nft/etc.png';
import completedOverlayImg from '@/assets/img/nft/nft_completed_overlay.png';
import canceledOverlayImg from '@/assets/img/nft/nft_cancled_overlay.png';

// NFT 이미지 크기
const NFT_WIDTH = 400;
const NFT_HEIGHT = 600;

// 텍스트 스타일
const TEXT_COLOR = '#111111';
const FONT_FAMILY = 'Pretendard';
const FONT_SIZE = 32;
const FONT_WEIGHT = 'bold';
const LINE_HEIGHT = 45;
const MAX_WIDTH = 350; // 텍스트 최대 너비 (좌우 여백 25px)
const MAX_LINES = 2; // 최대 줄 수

// 레이아웃 위치
const CATEGORY_BADGE_Y = 25; // 카테고리 배지 Y 위치
const CATEGORY_BADGE_X = 30; // 카테고리 배지 X 위치 (왼쪽 여백)
const CATEGORY_BADGE_SCALE = 0.5; // 카테고리 배지 크기 (70%)
const TITLE_START_Y = 100; // 계약 이름 시작 Y 위치

/**
 * 이미지 로드 함수
 */
const loadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
};

/**
 * 카테고리에 따른 배지 이미지 경로 반환
 */
const getCategoryImagePath = (categoryName?: string): string => {
  switch (categoryName) {
    case '디자인':
      return designImg;
    case '음악/공연':
      return musicImg;
    case '사진/영상/미디어':
      return pictureImg;
    default:
      return etcImg; // 기타 모든 카테고리
  }
};

/**
 * 텍스트를 단어 단위로 줄바꿈하고, 2줄 초과 시 말줄임 처리
 */
const wrapText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] => {
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const metrics = ctx.measureText(testLine);

    if (metrics.width > maxWidth) {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        // 단어 하나가 너무 길면 그대로 추가
        lines.push(word);
        currentLine = '';
      }
    } else {
      currentLine = testLine;
    }

    // 최대 줄 수 체크
    if (lines.length >= MAX_LINES) {
      break;
    }
  }

  // 마지막 줄 추가
  if (currentLine && lines.length < MAX_LINES) {
    lines.push(currentLine);
  }

  // 2줄 초과 시 말줄임 처리
  if (lines.length >= MAX_LINES) {
    const lastLine = lines[MAX_LINES - 1];
    const ellipsis = '...';
    let truncatedLine = lastLine;

    // "..." 포함하여 너비가 초과하지 않도록 조정
    while (ctx.measureText(truncatedLine + ellipsis).width > maxWidth && truncatedLine.length > 0) {
      truncatedLine = truncatedLine.slice(0, -1);
    }

    lines[MAX_LINES - 1] = truncatedLine + ellipsis;
    return lines.slice(0, MAX_LINES);
  }

  return lines;
};

/**
 * Canvas에 텍스트를 가운데 정렬하여 그리기
 */
const drawCenteredText = (
  ctx: CanvasRenderingContext2D,
  lines: string[],
  startY: number,
) => {
  lines.forEach((line, index) => {
    const y = startY + index * LINE_HEIGHT;
    ctx.fillText(line, NFT_WIDTH / 2, y);
  });
};

/**
 * NFT 이미지 생성
 * @param contract - 계약 데이터
 * @param status - 이미지 상태 ('active' | 'completed' | 'canceled')
 * @returns Promise<Blob> - 생성된 이미지 Blob
 */
export const generateNFTImage = async (
  contract: Contract,
  status: 'active' | 'completed' | 'canceled',
): Promise<Blob> => {
  console.log(`[NFT Image Generator] Generating ${status} NFT image...`);

  // Canvas 생성
  const canvas = document.createElement('canvas');
  canvas.width = NFT_WIDTH;
  canvas.height = NFT_HEIGHT;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  try {
    // 1. 배경 이미지 로드 및 그리기
    const background = await loadImage(backgroundImg);
    ctx.drawImage(background, 0, 0, NFT_WIDTH, NFT_HEIGHT);

    // 2. 카테고리 배지 이미지 로드 및 그리기
    const categoryImagePath = getCategoryImagePath(contract.project.categoryName);
    const categoryBadge = await loadImage(categoryImagePath);

    // 카테고리 배지를 상단 왼쪽에 배치 (크기 축소)
    const badgeWidth = categoryBadge.width * CATEGORY_BADGE_SCALE;
    const badgeHeight = categoryBadge.height * CATEGORY_BADGE_SCALE;
    ctx.drawImage(categoryBadge, CATEGORY_BADGE_X, CATEGORY_BADGE_Y, badgeWidth, badgeHeight);

    // 3. 계약 이름 텍스트 그리기
    ctx.font = `${FONT_WEIGHT} ${FONT_SIZE}px ${FONT_FAMILY}`;
    ctx.fillStyle = TEXT_COLOR;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    const titleLines = wrapText(ctx, contract.title, MAX_WIDTH);
    drawCenteredText(ctx, titleLines, TITLE_START_Y);

    // 4. 상태별 오버레이 그리기
    if (status === 'completed') {
      const completedOverlay = await loadImage(completedOverlayImg);
      ctx.drawImage(completedOverlay, 0, 0, NFT_WIDTH, NFT_HEIGHT);
    } else if (status === 'canceled') {
      const canceledOverlay = await loadImage(canceledOverlayImg);
      ctx.drawImage(canceledOverlay, 0, 0, NFT_WIDTH, NFT_HEIGHT);
    }

    // 5. Canvas를 Blob으로 변환
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to convert canvas to blob'));
          }
        },
        'image/png',
        1.0,
      );
    });

    console.log(`[NFT Image Generator] ${status} image generated successfully`);
    console.log(`  Image size: ${(blob.size / 1024).toFixed(2)} KB`);

    return blob;
  } catch (error) {
    console.error(`[NFT Image Generator] Failed to generate ${status} image:`, error);
    throw error;
  }
};

/**
 * NFT 이미지 번들 생성 (active/completed/canceled)
 * @param contract - 계약 데이터
 * @returns Promise<{ activeImage: Blob, completedImage: Blob, canceledImage: Blob }>
 */
export const generateNFTImageBundle = async (
  contract: Contract,
): Promise<{ activeImage: Blob; completedImage: Blob; canceledImage: Blob }> => {
  console.log('[NFT Image Generator] Generating NFT image bundle...');

  // 3가지 상태의 이미지를 병렬로 생성
  const [activeImage, completedImage, canceledImage] = await Promise.all([
    generateNFTImage(contract, 'active'),
    generateNFTImage(contract, 'completed'),
    generateNFTImage(contract, 'canceled'),
  ]);

  console.log('[NFT Image Generator] NFT image bundle generated successfully');

  return {
    activeImage,
    completedImage,
    canceledImage,
  };
};
