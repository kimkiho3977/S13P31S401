/**
 * LeaderProjectPost Page
 *
 * Description:
 * 리더가 새로운 프로젝트 공고를 등록하는 페이지
 * - 포지션, 제목, 요약, 설명, 기간, 장소, 이미지 등록
 * - 유효성 검사 및 시각적 피드백
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProjectForm } from '@/components/ui/ProjectForm';
import { createProject } from '@/api/project';
import type { CreateProjectRequest } from '@/types/project';
import { getPositionId } from '@/constants/categories';
import { getDistrictCode } from '@/constants/districts';

function LeaderProjectPost() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 제출
  const handleSubmit = async (data: {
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
      headcount?: string;
    }>;
    thumbnail: File | null;
  }) => {
    if (isSubmitting) return;
    if (!data.thumbnail) {
      console.error('썸네일 이미지가 필요합니다.');
      alert('썸네일 이미지를 등록해주세요.');
      return;
    }

    setIsSubmitting(true);

    try {
      // districtCode 조회
      // 온라인인 경우 세종시 코드를 기본으로 사용, 오프라인인 경우 선택한 지역 사용
      let districtCode: string;
      if (data.locationType === 'online') {
        districtCode = '3611000000'; // 세종특별자치시
      } else {
        const code = getDistrictCode(data.province, data.district);
        if (!code) {
          console.error('지역 코드를 찾을 수 없습니다:', data.province, data.district);
          alert('지역 정보를 확인해주세요.');
          setIsSubmitting(false);
          return;
        }
        districtCode = code;
      }

      // positions를 positionId로 변환
      const positions = data.positions.map(pos => {
        const positionId = getPositionId(pos.position);
        if (!positionId) {
          throw new Error(`포지션 ID를 찾을 수 없습니다: ${pos.position}`);
        }
        return {
          positionId,
          budget: pos.budget,
        };
      });

      // API 요청 데이터 준비
      const requestData: CreateProjectRequest = {
        districtCode,
        title: data.title,
        summary: data.summary,
        description: data.description,
        startDate: data.startDate,
        endDate: data.endDate,
        deadline: data.deadline,
        positions,
        thumbnail: data.thumbnail,
      };

      const response = await createProject(requestData);

      console.log('프로젝트 등록 성공:', response);

      // 등록 성공 후 프로젝트 목록 페이지로 이동
      navigate('/leader-project-list');
    } catch (error) {
      console.error('프로젝트 등록 실패:', error);
      // TODO: 에러 토스트 메시지 표시
      alert('프로젝트 등록에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return <ProjectForm mode="create" onSubmit={handleSubmit} />;
}

export default LeaderProjectPost;
