// pages/project-post-detail/components/ProjectPostApply.tsx
import { useState } from 'react';
import { Calendar, DollarSign, MapPin, Wifi, Building } from 'lucide-react';
import { ApplyCheckModal } from './ApplyCheckModal';

interface ProjectPostApplyProps {
  projectId: string | number;
  startDate: string;
  endDate: string;
  price: number;
  location: string;
  isOnline: boolean;
}

export function ProjectPostApply({
  projectId,
  startDate,
  endDate,
  price,
  location,
  isOnline,
}: ProjectPostApplyProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm p-6 space-y-6 sticky top-6">
        <h2 className="text-xl font-bold text-moas-text">프로젝트 정보</h2>

        {/* 프로젝트 기간 */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-moas-gray-6">
            <Calendar className="h-5 w-5" />
            <span className="font-semibold">프로젝트 기간</span>
          </div>
          <div className="pl-7 text-moas-text flex items-center gap-1">
            <span>{startDate}</span>
            <span className="text-moas-gray-6">~</span>
            <span>{endDate}</span>
          </div>
        </div>

        {/* 금액 */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-moas-gray-6">
            <DollarSign className="h-5 w-5" />
            <span className="font-semibold">금액</span>
          </div>
          <div className="pl-7 text-xl font-bold text-moas-text">{price.toLocaleString()}원</div>
        </div>

        {/* 온오프라인 여부 */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-moas-gray-6">
            {isOnline ? <Wifi className="h-5 w-5" /> : <Building className="h-5 w-5" />}
            <span className="font-semibold">진행 방식</span>
          </div>
          <div className="pl-7">
            <span
              className={`inline-block px-3 py-1 rounded text-sm font-semibold ${
                isOnline ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
              }`}
            >
              {isOnline ? '온라인' : '오프라인'}
            </span>
          </div>
        </div>

        {/* 장소 (오프라인인 경우만) */}
        {!isOnline && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-moas-gray-6">
              <MapPin className="h-5 w-5" />
              <span className="font-semibold">장소</span>
            </div>
            <div className="pl-7 text-moas-text">{location}</div>
          </div>
        )}

        {/* 지원하기 버튼 */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="w-full bg-moas-main font-bold text-base py-2 rounded-lg hover:bg-moas-main/90 transition-colors"
        >
          프로젝트 지원하기
        </button>
      </div>

      <ApplyCheckModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        projectId={projectId}
      />
    </>
  );
}
