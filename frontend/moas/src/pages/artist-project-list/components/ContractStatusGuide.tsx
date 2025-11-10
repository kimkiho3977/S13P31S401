// src/pages/artist-project-list/components/ContractStatusGuide.tsx

import { ChevronRight } from 'lucide-react';
import type { ContractFilterType } from '../types';

interface ContractStatusGuideProps {
  currentFilter: ContractFilterType;
}

export function ContractStatusGuide({ currentFilter }: ContractStatusGuideProps) {
  // 전체 탭일 때는 표시하지 않음
  if (currentFilter === 'all') {
    return null;
  }

  const guideConfig = {
    inProgress: {
      title: '계약 진행중',
      description: '계약이 진행 중인 프로젝트입니다',
      steps: [
        { label: '계약서 도착', color: 'bg-moas-main' },
        { label: '아티스트 서명완료', color: 'bg-moas-state-1' },
        { label: '리더 결제대기', color: 'bg-moas-state-1' },
      ],
    },
    completed: {
      title: '계약 완료',
      description: '계약이 완료된 프로젝트입니다',
      steps: [
        { label: '리더 결제완료', color: 'bg-moas-state-1' },
        { label: '정산완료', color: 'bg-moas-state-1' },
      ],
    },
    cancelled: {
      title: '계약 취소',
      description: '계약이 취소된 프로젝트입니다',
      steps: [
        { label: '계약 거절', color: 'bg-moas-error' },
        { label: '계약서 철회', color: 'bg-moas-error' },
        { label: '취소요청', color: 'bg-moas-error' },
      ],
    },
  };

  const config = guideConfig[currentFilter];

  return (
    <div className="mb-6 rounded-lg bg-white border border-moas-gray-3 p-4">
      {/* 제목 */}
      <div className="mb-3">
        <h3 className="font-pretendard text-base font-bold text-moas-text">{config.title}</h3>
        <p className="font-pretendard text-sm text-moas-gray-6 mt-1">{config.description}</p>
      </div>

      {/* 단계 표시 */}
      <div className="flex items-center gap-2">
        {config.steps.map((step, index) => (
          <div key={index} className="flex items-center gap-2">
            <div
              className={`px-3 py-1.5 rounded-lg ${step.color} text-white font-pretendard text-xs font-medium`}
            >
              {step.label}
            </div>
            {index < config.steps.length - 1 && (
              <ChevronRight className="w-4 h-4 text-moas-gray-5" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
