/**
 * LeaderSidebar Component
 *
 * Props:
 * - activeFilter (string): 현재 활성화된 필터
 * - onFilterChange (function): 필터 변경 콜백
 *
 * Description:
 * 리더 프로젝트 관리 페이지의 좌측 사이드바 컴포넌트
 */

import { useNavigate } from 'react-router-dom';

type FilterType = 'all' | 'recruiting' | 'closed';

interface LeaderSidebarProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

export function LeaderSidebar({ activeFilter, onFilterChange }: LeaderSidebarProps) {
  const navigate = useNavigate();

  return (
    <aside className="w-60 shrink-0 border-r border-moas-gray-2 px-6 py-12">
      {/* 내 프로젝트 타이틀 */}
      <h1 className="mb-12 font-pretendard text-2xl font-medium leading-none text-moas-black">
        내 프로젝트
      </h1>

      {/* 전체 공고 섹션 */}
      <div className="mb-6">
        <h2
          onClick={() => onFilterChange('all')}
          className={`mb-4 cursor-pointer font-pretendard text-xl font-bold leading-none transition-colors ${
            activeFilter === 'all' ? 'text-moas-main' : 'text-moas-black'
          }`}
        >
          전체 공고
        </h2>
        <div className="space-y-3">
          <button
            onClick={() => onFilterChange('recruiting')}
            className={`block font-pretendard text-base font-medium leading-none transition-colors ${
              activeFilter === 'recruiting' ? 'text-moas-main' : 'text-moas-gray-7'
            }`}
          >
            모집 중 공고
          </button>
          <button
            onClick={() => onFilterChange('closed')}
            className={`block font-pretendard text-base font-medium leading-none transition-colors ${
              activeFilter === 'closed' ? 'text-moas-main' : 'text-moas-gray-7'
            }`}
          >
            마감된 공고
          </button>
          <button
            onClick={() => navigate('/leader-project-post')}
            className="block font-pretendard text-base font-medium leading-none text-moas-gray-7 transition-colors hover:text-moas-black"
          >
            새 공고 등록
          </button>
        </div>
      </div>

      {/* 구분선 */}
      <div className="my-6 h-px w-full bg-moas-gray-2" />

      {/* 전체 계약 섹션 */}
      <div>
        <h2 className="mb-4 font-pretendard text-xl font-bold leading-none text-moas-black">
          전체 계약
        </h2>
        <div className="space-y-3">
          <button className="block font-pretendard text-base font-medium leading-none text-moas-gray-7 transition-colors hover:text-moas-black">
            진행 중 계약
          </button>
          <button className="block font-pretendard text-base font-medium leading-none text-moas-gray-7 transition-colors hover:text-moas-black">
            완료된 계약
          </button>
          <button className="block font-pretendard text-base font-medium leading-none text-moas-gray-7 transition-colors hover:text-moas-black">
            정산 완료
          </button>
        </div>
      </div>
    </aside>
  );
}
