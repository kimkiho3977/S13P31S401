/**
 * PositionCard Component
 *
 * Props:
 * - position (object): 포지션 정보
 * - isExpanded (boolean): 확장 여부
 * - onToggle (function): 토글 핸들러
 * - children (ReactNode): 지원자 리스트
 *
 * Description:
 * 포지션별 지원자 목록을 표시하는 확장 가능한 카드 컴포넌트
 */

import type { ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

import { Badge } from '@/components/ui/badge';

interface Position {
  id: number;
  category: string;
  position: string;
  status: 'recruiting' | 'closed';
  recruitCount: string;
  applicants: unknown[];
}

interface PositionCardProps {
  position: Position;
  isExpanded: boolean;
  onToggle: () => void;
  children?: ReactNode;
}

export function PositionCard({ position, isExpanded, onToggle, children }: PositionCardProps) {
  return (
    <div className="overflow-hidden rounded-2xl border-2 border-moas-gray-2 bg-white">
      {/* 포지션 헤더 */}
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between px-8 py-6 transition-colors hover:bg-moas-gray-1"
      >
        <div className="flex items-center gap-4">
          <h3 className="text-[24px] font-bold text-moas-text">
            {position.category} - {position.position}
          </h3>
          <Badge
            className={`h-8 rounded-full px-3 font-medium text-base ${
              position.status === 'recruiting'
                ? 'bg-moas-leader text-white'
                : 'bg-moas-gray-3 text-moas-gray-7'
            }`}
          >
            {position.status === 'recruiting' ? '모집중' : '마감'}
          </Badge>
          <span className="text-[16px] font-medium text-moas-gray-6">
            모집 인원: {position.recruitCount}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[16px] font-medium text-moas-gray-6">
            지원자 {position.applicants.length}명
          </span>
          {isExpanded ? (
            <ChevronUp className="h-6 w-6 text-moas-gray-6" />
          ) : (
            <ChevronDown className="h-6 w-6 text-moas-gray-6" />
          )}
        </div>
      </button>

      {/* 지원자 리스트 */}
      {isExpanded && position.applicants.length > 0 && (
        <div className="border-t-2 border-moas-gray-2 bg-moas-gray-1 px-8 py-6">
          <div className="space-y-4">{children}</div>
        </div>
      )}
    </div>
  );
}
