/**
 * NFT Image Generator
 *
 * NFTCard 컴포넌트를 이미지로 변환하는 유틸리티
 * html2canvas를 사용하여 DOM 요소를 캡처
 */

import html2canvas from 'html2canvas';

/**
 * DOM 요소를 이미지 Blob으로 변환
 * @param element - 캡처할 DOM 요소
 * @param fileName - 생성할 파일명
 * @returns Promise<Blob> - 이미지 Blob
 */
export const captureElementAsImage = async (
  element: HTMLElement,
  fileName: string = 'nft-image.png',
): Promise<Blob> => {
  try {
    // html2canvas로 요소 캡처
    const canvas = await html2canvas(element, {
      scale: 2, // 고해상도를 위해 2배 스케일
      useCORS: true, // 외부 이미지 허용
      logging: false, // 로그 비활성화
      backgroundColor: null, // 투명 배경
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
    });

    // Canvas를 Blob으로 변환
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to convert canvas to blob'));
          }
        },
        'image/png',
        1.0, // 최고 품질
      );
    });
  } catch (error) {
    console.error('[NFT Image Generator] Failed to capture element:', error);
    throw error;
  }
};

/**
 * NFTCard의 앞면과 뒷면을 각각 캡처
 * @param frontElement - 앞면 카드 DOM 요소
 * @param backElement - 뒷면 카드 DOM 요소
 * @returns Promise<{ front: Blob, back: Blob }> - 앞뒤 이미지 Blob
 */
export const captureNFTCard = async (
  frontElement: HTMLElement,
  backElement: HTMLElement,
): Promise<{ front: Blob; back: Blob }> => {
  console.log('[NFT Image Generator] Capturing NFT card images...');

  const [front, back] = await Promise.all([
    captureElementAsImage(frontElement, 'nft-front.png'),
    captureElementAsImage(backElement, 'nft-back.png'),
  ]);

  console.log('[NFT Image Generator] NFT card images captured successfully');
  console.log('  Front image size:', (front.size / 1024).toFixed(2), 'KB');
  console.log('  Back image size:', (back.size / 1024).toFixed(2), 'KB');

  return { front, back };
};

/**
 * NFT 이미지 번들 생성 (active, completed, canceled 모두 동일)
 * @param cardElement - 캡처할 NFTCard DOM 요소
 * @returns Promise<{ activeImage: Blob, completedImage: Blob, canceledImage: Blob }>
 */
export const generateNFTImageBundle = async (
  cardElement: HTMLElement,
): Promise<{ activeImage: Blob; completedImage: Blob; canceledImage: Blob }> => {
  console.log('[NFT Image Generator] Generating NFT image bundle...');

  // 현재는 모두 동일한 이미지로 생성
  const imageBlob = await captureElementAsImage(cardElement, 'nft-card.png');

  console.log('[NFT Image Generator] NFT image bundle generated successfully');
  console.log('  Image size:', (imageBlob.size / 1024).toFixed(2), 'KB');

  return {
    activeImage: imageBlob,
    completedImage: imageBlob,
    canceledImage: imageBlob,
  };
};
