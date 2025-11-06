// src/constants/categories.ts

/**
 * 아티스트 포지션 카테고리
 * API positionId와 매핑되는 카테고리 목록
 */
export const POSITION_CATEGORIES: Record<number, string> = {
  1: '댄서',
  2: '뮤지션',
  3: 'DJ',
  4: '가수',
  5: '기타',
  6: '포토그래퍼',
  7: '영상 감독',
  8: '크리에이터',
  9: '배우',
  10: '모델',
  11: '일러스트레이터',
  12: '그래픽 디자이너',
  13: '그래피티 디자이너',
  14: '타투이스트',
  15: '3D 아티스트',
  16: '모션그래픽 디자이너',
  17: '기타',
} as const;

/**
 * positionId로 카테고리명 조회
 */
export const getCategoryName = (positionId: number): string => {
  return POSITION_CATEGORIES[positionId] || '알 수 없음';
};

/**
 * 카테고리명으로 positionId 조회
 */
export const getPositionId = (categoryName: string): number | undefined => {
  const entry = Object.entries(POSITION_CATEGORIES).find(
    ([_, name]) => name === categoryName
  );
  return entry ? Number(entry[0]) : undefined;
};

/**
 * 모든 카테고리 목록 배열로 반환
 */
export const getCategoryList = () => {
  return Object.entries(POSITION_CATEGORIES).map(([id, name]) => ({
    id: Number(id),
    name,
  }));
};