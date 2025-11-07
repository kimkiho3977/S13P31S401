// src/pages/project-apply/ProjectApplyPage.tsx
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProjectInfo } from './components/ProjectInfo';
import { PortfolioSelection } from './components/PortfolioSelection';
import { ApplyConfirmModal } from './components/ApplyConfirmModal';

export function ProjectApplyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { projectId, categoryId } = location.state || {};

  // 임시 데이터 (나중에 API로 받아올 데이터)
  const projectData = {
    name: '3D 디자이너 구합니다 3D 디자이너 구합니다',
    description:
      '저희 프로젝트에서 3D 디자이너를 찾고 있습니다. 캐릭터 모델링 및 애니메이션 작업을 담당하실 분을 모집합니다.',
    price: 5000000,
    isOnline: false,
    location: '서울시 강남구',
    recruitFields: '3D 아티스트, 모션그래픽 디자이너',
    selectedField: '3D 아티스트',
  };

  const [selectedPortfolio, setSelectedPortfolio] = useState({
    id: 1,
    category: '3D 아티스트',
    title: '캐릭터 모델링 포트폴리오',
    createdAt: '2024.11.01',
  });

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  const handleApplyConfirm = () => {
    // TODO: 지원 API 호출
    console.log('프로젝트 지원:', { projectId, categoryId, portfolioId: selectedPortfolio.id });
    setIsConfirmModalOpen(false);
    // 지원 완료 후 처리 (예: 성공 메시지 표시 후 페이지 이동)
    alert('프로젝트 지원이 완료되었습니다.');
    navigate(-1);
  };

  // const handleChat = () => {
  //   // TODO: 채팅 페이지로 이동
  //   navigate('/chat');
  // };

  const handleCancel = () => {
    navigate(-1);
  };

  return (
    <>
      <div className="w-full min-h-screen font-pretendard">
        <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
          <PageHeader
            title="프로젝트 지원"
            description="프로젝트 정보를 확인하고 포트폴리오를 선택해주세요"
          />

          <div className="space-y-6">
            {/* 프로젝트 정보 */}
            <ProjectInfo project={projectData} />

            {/* 포트폴리오 선택 */}
            <PortfolioSelection
              selectedPortfolio={selectedPortfolio}
              onPortfolioChange={setSelectedPortfolio}
            />
          </div>

          {/* 하단 버튼 */}
          <div className="flex gap-4">
            <button
              onClick={handleCancel}
              className="flex-1 px-6 py-3 border-2 border-moas-gray-3 text-moas-gray-6 rounded-lg hover:bg-moas-gray-2 transition-colors font-semibold"
            >
              취소
            </button>

            <button
              onClick={() => setIsConfirmModalOpen(true)}
              className="flex-1 px-6 py-3 bg-moas-main rounded-lg hover:bg-moas-main/90 transition-colors font-semibold"
            >
              지원하기
            </button>
          </div>
        </div>
      </div>

      <ApplyConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleApplyConfirm}
      />
    </>
  );
}
