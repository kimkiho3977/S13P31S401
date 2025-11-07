/**
 * LeaderProjectEdit Page
 *
 * Description:
 * 리더가 기존 프로젝트 공고를 수정하는 페이지
 * - ProjectForm 컴포넌트의 edit 모드 사용
 * - 취소, 저장 버튼 제공
 */

import { useNavigate, useParams } from 'react-router-dom';
import { ProjectForm } from '@/components/ui/ProjectForm';

function LeaderProjectEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  // TODO: API를 통해 프로젝트 데이터 가져오기
  // const { data: project } = useProject(id);

  // 임시 초기 데이터 (실제로는 API에서 가져와야 함)
  const initialData = {
    title: '프로젝트 제목',
    summary: '프로젝트 요약',
    description: '프로젝트 설명',
    startDate: '2025-01-01',
    endDate: '2025-01-07',
    deadline: '2024-12-25',
    locationType: 'online' as const,
    province: '',
    district: '',
    positions: [
      { id: 1, category: '사진/영상/미디어', position: '촬영 감독', budget: '2,000,000', headcount: '2' },
    ],
    thumbnail: null,
  };

  /**
   * 프로젝트 수정 내용을 저장하고 목록 페이지로 이동
   * @param data - 수정된 프로젝트 데이터
   */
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
      headcount?: string;
    }>;
    thumbnail: File | null;
  }) => {
    // TODO: API 호출로 프로젝트 업데이트
    console.log('프로젝트 수정:', { id, ...data });

    // 수정 완료 후 목록 페이지로 이동
    navigate('/leader-project-list');
  };

  /**
   * 수정을 취소하고 프로젝트 목록 페이지로 이동
   */
  const handleCancel = () => {
    navigate('/leader-project-list');
  };

  return <ProjectForm mode="edit" initialData={initialData} onSubmit={handleSubmit} onCancel={handleCancel} />;
}

export default LeaderProjectEdit;
