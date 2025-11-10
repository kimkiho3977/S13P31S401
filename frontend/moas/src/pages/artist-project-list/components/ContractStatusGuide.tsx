// src/pages/artist-project-list/components/ContractStatusGuide.tsx

import { ChevronRight } from 'lucide-react';
import type { ContractFilterType } from '../types';

interface StepItem {
  label: string;
  color: string;
  desc?: string; // 선택
}

interface ContractGuideConfig {
  title: string;
  description: string;
  steps: StepItem[];
}

interface ContractStatusGuideProps {
  currentFilter: ContractFilterType;
}

export function ContractStatusGuide({ currentFilter }: ContractStatusGuideProps) {
  if (currentFilter === 'all') return null;

  const guideConfig: Record<Exclude<ContractFilterType, 'all'>, ContractGuideConfig> = {
    inProgress: {
      title: '계약 진행중',
      description: '계약이 진행 중인 프로젝트입니다',
      steps: [
        { label: '계약서 도착', color: 'bg-moas-main' },
        { label: '아티스트 서명완료', color: 'bg-moas-state-2' },
        { label: '리더 결제대기', color: 'bg-moas-state-1' },
      ],
    },
    completed: {
      title: '계약 완료',
      description: '계약이 완료된 프로젝트입니다',
      steps: [
        { label: '리더 결제완료', color: 'bg-moas-state-2' },
        { label: '정산완료', color: 'bg-moas-state-3' },
      ],
    },
    cancelled: {
      title: '계약 취소',
      description: '계약이 취소된 프로젝트입니다',
      steps: [
        {
          label: '계약 거절',
          color: 'bg-moas-error',
          desc: '아티스트가 계약을 거절',
        },
        { label: '계약서 철회', color: 'bg-moas-error', desc: '아티스트가 계약서 수정을 요청' },
        {
          label: '취소요청',
          color: 'bg-moas-error',
          desc: '계약 취소를 요청',
        },
      ],
    },
  };

  const config = guideConfig[currentFilter];

  return (
    <div className="mb-6 rounded-lg bg-white p-0 pt-4 pb-4 pl-2">
      {/* 제목 */}
      <div className="mb-3">
        <h3 className="font-pretendard text-base font-bold text-moas-text">{config.title}</h3>
        <p className="font-pretendard text-sm text-moas-gray-6 mt-1">{config.description}</p>
      </div>

      {/* 단계 표시 */}
      {currentFilter !== 'cancelled' ? (
        // 기본 가로형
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
      ) : (
        // 취소 상태일 때 세로형
        <div className="flex flex-col gap-3 mt-2">
          {config.steps.map((step, index) => (
            <div key={index} className="flex items-start gap-3">
              <div
                className={`px-3 py-1.5 rounded-lg ${step.color} text-white font-pretendard text-xs font-medium w-20 text-center`}
              >
                {step.label}
              </div>
              {/* desc가 있을 때만 렌더링 */}
              {step.desc && (
                <p className="text-sm text-moas-gray-6 mt-0.5 font-pretendard">{step.desc}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
