/**
 * LeaderProjectPost Page
 *
 * Description:
 * 리더가 새로운 프로젝트 공고를 등록하는 페이지
 * - 포지션, 제목, 요약, 설명, 기간, 장소, 이미지 등록
 * - 유효성 검사 및 시각적 피드백
 */

import { ProjectForm } from '@/components/ui/ProjectForm';

function LeaderProjectPost() {
  // 제출
  const handleSubmit = (data: {
    title: string;
    summary: string;
    description: string;
    startDate: string;
    endDate: string;
    deadline: string;
    locationType: 'online' | 'offline';
    province: string;
    district: string;
    positions: Array<{
      id: number;
      category: string;
      position: string;
      budget: string;
      headcount: string;
    }>;
    thumbnail: File | null;
  }) => {
    // TODO: API 호출
    console.log('제출:', data);
  };

  return <ProjectForm mode="create" onSubmit={handleSubmit} />;
}

export default LeaderProjectPost;
