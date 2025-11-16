/**
 * NFT Image Generator
 *
 * NFTCard 컴포넌트를 이미지로 변환하는 유틸리티
 * html2canvas를 사용하여 DOM 요소를 캡처
 */

import html2canvas from 'html2canvas';

/**
 * oklab 색상을 RGB로 변환하는 헬퍼 함수
 */
const convertColorToRGB = (color: string): string => {
  // 이미 RGB 형식이면 그대로 반환
  if (color.startsWith('rgb')) return color;

  // oklab, oklch 등을 감지하면 임시 요소를 만들어 브라우저가 RGB로 변환하게 함
  if (color.includes('oklab') || color.includes('oklch') || color.includes('color(')) {
    try {
      const tempEl = document.createElement('div');
      tempEl.style.color = color;
      document.body.appendChild(tempEl);
      const computed = window.getComputedStyle(tempEl).color;
      document.body.removeChild(tempEl);
      return computed;
    } catch {
      return 'rgb(0, 0, 0)'; // 폴백
    }
  }

  return color;
};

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
  let clonedElement: HTMLElement | null = null;

  try {
    console.log('[NFT Image Generator] Preparing element for capture...');

    // 원본 요소의 크기를 먼저 저장 (복제 전)
    const originalWidth = element.offsetWidth;
    const originalHeight = element.offsetHeight;
    console.log(`[NFT Image Generator] Original element size: ${originalWidth}x${originalHeight}`);

    // 1단계: 원본 요소를 복제 (원본은 전혀 건드리지 않음)
    clonedElement = element.cloneNode(true) as HTMLElement;

    // 복제본을 임시로 DOM에 추가 (화면 내에서 투명하게)
    clonedElement.style.position = 'fixed';
    clonedElement.style.top = '0';
    clonedElement.style.left = '0';
    clonedElement.style.width = `${originalWidth}px`;
    clonedElement.style.height = `${originalHeight}px`;
    clonedElement.style.opacity = '0';
    clonedElement.style.pointerEvents = 'none';
    clonedElement.style.zIndex = '-9999';
    document.body.appendChild(clonedElement);

    // 2단계: 복제본의 모든 Tailwind 클래스를 제거하고 인라인 스타일로 대체
    const allElements = [clonedElement, ...Array.from(clonedElement.querySelectorAll('*'))] as HTMLElement[];

    allElements.forEach((el) => {
      // 원본 요소에서 computed style 가져오기
      const computed = window.getComputedStyle(el);

      // 중요한 스타일만 인라인으로 복사
      const inlineStyles: string[] = [];

      // 색상 관련 속성 - RGB 값만 추출
      const colorValue = computed.color;
      if (colorValue && colorValue.startsWith('rgb')) {
        inlineStyles.push(`color: ${colorValue}`);
      }

      const bgColor = computed.backgroundColor;
      if (bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor.startsWith('rgb')) {
        inlineStyles.push(`background-color: ${bgColor}`);
      }

      // 레이아웃 속성
      inlineStyles.push(`display: ${computed.display}`);
      inlineStyles.push(`width: ${computed.width}`);
      inlineStyles.push(`height: ${computed.height}`);
      inlineStyles.push(`padding: ${computed.padding}`);
      inlineStyles.push(`margin: ${computed.margin}`);
      inlineStyles.push(`border-radius: ${computed.borderRadius}`);
      inlineStyles.push(`font-size: ${computed.fontSize}`);
      inlineStyles.push(`font-weight: ${computed.fontWeight}`);
      inlineStyles.push(`text-align: ${computed.textAlign}`);
      inlineStyles.push(`line-height: ${computed.lineHeight}`);
      inlineStyles.push(`opacity: ${computed.opacity}`);

      // 배경 이미지 (URL만 허용, gradient 제외)
      const bgImage = computed.backgroundImage;
      if (bgImage && bgImage !== 'none' && bgImage.startsWith('url(')) {
        inlineStyles.push(`background-image: ${bgImage}`);
        inlineStyles.push(`background-size: ${computed.backgroundSize}`);
        inlineStyles.push(`background-position: ${computed.backgroundPosition}`);
      }

      // 클래스 제거하고 인라인 스타일 적용
      el.removeAttribute('class');
      el.setAttribute('style', inlineStyles.join('; '));
    });

    console.log('[NFT Image Generator] Starting html2canvas capture...');

    // 3단계: 복제본을 html2canvas로 캡처
    const canvas = await html2canvas(clonedElement, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: clonedElement.scrollWidth,
      windowHeight: clonedElement.scrollHeight,
    });

    console.log('[NFT Image Generator] Canvas captured successfully');
    console.log(`[NFT Image Generator] Canvas size: ${canvas.width}x${canvas.height}`);

    // 4단계: Canvas를 Blob으로 변환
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
        1.0
      );
    });

    console.log('[NFT Image Generator] Blob created successfully');
    return blob;

  } catch (error) {
    console.error('[NFT Image Generator] Failed to capture element:', error);
    throw error;
  } finally {
    // 5단계: 복제본 제거 (원본은 그대로 유지됨)
    if (clonedElement && clonedElement.parentNode) {
      console.log('[NFT Image Generator] Removing cloned element...');
      clonedElement.parentNode.removeChild(clonedElement);
    }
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
 * NFT 이미지 번들 생성 (앞면만 캡처, active/completed/canceled 모두 동일)
 * @param cardElement - 캡처할 NFTCard DOM 요소 (앞면만)
 * @returns Promise<{ activeImage: Blob, completedImage: Blob, canceledImage: Blob }>
 */
export const generateNFTImageBundle = async (
  cardElement: HTMLElement,
): Promise<{ activeImage: Blob; completedImage: Blob; canceledImage: Blob }> => {
  console.log('[NFT Image Generator] Generating NFT image bundle...');

  // NFTCard 앞면만 캡처
  // NFTCard는 앞면/뒷면이 모두 렌더링되어 있지만, 첫 번째 자식(앞면)만 캡처
  const frontCard = cardElement.querySelector('.absolute.inset-0') as HTMLElement;

  if (!frontCard) {
    throw new Error('NFT 카드 앞면을 찾을 수 없습니다.');
  }

  // 앞면만 캡처
  const imageBlob = await captureElementAsImage(frontCard, 'nft-front.png');

  console.log('[NFT Image Generator] NFT image bundle generated successfully');
  console.log('  Image size:', (imageBlob.size / 1024).toFixed(2), 'KB');

  // 모두 동일한 앞면 이미지로 반환
  return {
    activeImage: imageBlob,
    completedImage: imageBlob,
    canceledImage: imageBlob,
  };
};
