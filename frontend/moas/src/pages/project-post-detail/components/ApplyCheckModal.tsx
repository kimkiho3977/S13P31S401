// src/pages/project-post-detail/components/ApplyCheckModal.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { getPositionId } from '@/constants/categories';
import type { ProjectItem, ProjectPosition } from '@/types/project';

interface ApplyCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: ProjectItem;
}

export function ApplyCheckModal({ isOpen, onClose, project }: ApplyCheckModalProps) {
  const navigate = useNavigate();
  const [selectedPosition, setSelectedPosition] = useState<ProjectPosition | null>(null);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (selectedPosition) {
      // positionName으로 positionId 찾기
      const positionId = getPositionId(selectedPosition.positionName);

      console.log('Selected position:', selectedPosition);
      console.log('Position ID from mapping:', positionId);
      console.log('Project Position ID:', selectedPosition.projectPositionId);

      navigate('/project-apply', {
        state: {
          project: project,
          position: selectedPosition.positionName,
          positionId: positionId, // ⭐ 카테고리 매핑 ID 사용
          projectPositionId: selectedPosition.projectPositionId, // ⭐ API용 프로젝트 포지션 ID 추가
        },
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md mx-4 p-6 space-y-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-moas-gray-6 hover:text-moas-text transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Title */}
        <h2 className="text-xl font-bold text-moas-text">프로젝트 지원</h2>

        {/* Project Name */}
        <div className="space-y-1">
          <p className="text-sm font-semibold text-moas-gray-6">프로젝트 명</p>
          <p className="text-moas-text break-words">{project.title}</p>
        </div>

        {/* Message */}
        <p className="text-moas-text">이 프로젝트에 지원하시겠습니까?</p>

        {/* Position Selection */}
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-moas-gray-6">지원 포지션 선택</label>
          <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
            {project.positions.length > 0 ? (
              project.positions.map((position, index) => (
                <button
                  key={`${position.projectPositionId || position.positionId || index}`}
                  onClick={() => setSelectedPosition(position)}
                  className={`w-full px-4 py-3 rounded-lg border-2 font-semibold transition-all text-left ${
                    selectedPosition?.positionName === position.positionName
                      ? 'border-moas-main bg-moas-main/10 text-moas-main'
                      : 'border-moas-gray-3 text-moas-gray-6 hover:border-moas-gray-4'
                  }`}
                >
                  {position.positionName}
                </button>
              ))
            ) : (
              <p className="text-sm text-moas-gray-6 text-center py-4">
                지원 가능한 포지션이 없습니다.
              </p>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-moas-gray-3 text-moas-gray-6 rounded-lg hover:bg-moas-gray-1 transition-colors font-semibold"
          >
            취소
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedPosition}
            className="flex-1 px-4 py-2 bg-moas-main text-white rounded-lg hover:bg-moas-main/90 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
