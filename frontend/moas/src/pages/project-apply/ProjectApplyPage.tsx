// src/pages/project-apply/ProjectApplyPage.tsx
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProjectInfo } from './components/ProjectInfo';
import { PortfolioSelection } from './components/PortfolioSelection';
import { MessageInput } from './components/MessageInput';
import { ApplyConfirmModal } from './components/ApplyConfirmModal';
import { getMyPortfolios, getMyPortfolioByPosition } from '@/api/portfolio';
import type { MyPortfolioItem } from '@/types/portfolio';
import { applyToProject } from '@/api/apply';
import type { ProjectItem } from '@/types/project';

export function ProjectApplyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { project, position, positionId, projectPositionId } = location.state || {};

  const projectData = project as ProjectItem | undefined;

  const [selectedPortfolio, setSelectedPortfolio] = useState<MyPortfolioItem | null>(null);
  const [allPortfolios, setAllPortfolios] = useState<MyPortfolioItem[]>([]);
  const [message, setMessage] = useState('');
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasPositionPortfolio, setHasPositionPortfolio] = useState(true);

  useEffect(() => {
    console.log('ProjectApplyPage state:', { project, position, positionId, projectPositionId });

    if (!projectData || (!projectPositionId && !positionId)) {
      console.error('Missing required data:', { projectData, positionId, projectPositionId });
      alert('프로젝트 정보가 올바르지 않습니다.');
      navigate('/project-post');
      return;
    }

    const fetchPortfolios = async () => {
      try {
        setIsLoading(true);

        // 1. 모든 포트폴리오 목록 조회
        const allPortfoliosResponse = await getMyPortfolios();
        setAllPortfolios(allPortfoliosResponse.data);

        // 2. positionId가 있으면 해당 포지션의 포트폴리오 조회 시도
        if (positionId) {
          try {
            const positionPortfolio = await getMyPortfolioByPosition(positionId);
            console.log('Position portfolio found:', positionPortfolio);

            // 해당 포지션의 포트폴리오가 있으면 기본 선택
            setSelectedPortfolio(positionPortfolio);
            setHasPositionPortfolio(true);
          } catch (error) {
            console.log('No portfolio found for this position:', error);

            // 해당 포지션의 포트폴리오가 없으면 첫 번째 포트폴리오 선택 (있는 경우)
            setHasPositionPortfolio(false);
            if (allPortfoliosResponse.data.length > 0) {
              setSelectedPortfolio(allPortfoliosResponse.data[0]);
            }
          }
        } else {
          // positionId가 없으면 첫 번째 포트폴리오를 기본 선택
          if (allPortfoliosResponse.data.length > 0) {
            setSelectedPortfolio(allPortfoliosResponse.data[0]);
          }
        }
      } catch (error) {
        console.error('포트폴리오 조회 실패:', error);
        setHasPositionPortfolio(false);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPortfolios();
  }, [projectData, positionId, projectPositionId, navigate]);

  const handleApplyConfirm = async () => {
    if (!selectedPortfolio || !projectData) {
      alert('지원 정보가 올바르지 않습니다.');
      return;
    }

    // projectPositionId가 있으면 사용, 없으면 positionId 사용
    const finalPositionId = projectPositionId || positionId;

    if (!finalPositionId) {
      alert('포지션 정보가 올바르지 않습니다.');
      return;
    }

    try {
      console.log('Applying with:', {
        projectId: projectData.id,
        projectPositionId: finalPositionId,
        portfolioId: selectedPortfolio.portfolioId,
        message,
      });

      await applyToProject(projectData.id, {
        projectPositionId: finalPositionId,
        portfolioId: selectedPortfolio.portfolioId,
        message,
      });

      setIsConfirmModalOpen(false);
      alert('프로젝트 지원이 완료되었습니다.');
      navigate('/artist-project-list');
    } catch (error) {
      console.error('프로젝트 지원 실패:', error);
      alert('프로젝트 지원에 실패했습니다.');
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  if (!projectData) {
    return null;
  }

  // 선택한 포지션 정보 찾기
  const selectedPositionInfo =
    projectData.positions.find((p) => p.positionName === position) || projectData.positions[0];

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
            <ProjectInfo
              project={{
                name: projectData.title,
                description: projectData.summary,
                price: selectedPositionInfo?.budget || 0,
                isOnline: projectData.isOnline,
                location: projectData.district || projectData.province,
                recruitFields: projectData.positions.map((p) => p.positionName).join(', '),
                selectedField: position || selectedPositionInfo?.positionName || '',
              }}
            />

            {/* 포트폴리오 선택 */}
            <PortfolioSelection
              selectedPortfolio={selectedPortfolio}
              onPortfolioChange={setSelectedPortfolio}
              allPortfolios={allPortfolios}
              isLoading={isLoading}
              hasPositionPortfolio={hasPositionPortfolio}
            />

            {/* 메시지 입력 */}
            <MessageInput message={message} onMessageChange={setMessage} />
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
              disabled={!selectedPortfolio}
              className="flex-1 px-6 py-3 bg-moas-main rounded-lg hover:bg-moas-main/90 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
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
