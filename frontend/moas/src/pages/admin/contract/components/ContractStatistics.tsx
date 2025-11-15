// src/pages/admin/contract/components/ContractStatistics.tsx
import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { getContractStatistics } from '@/api/admin/contract';
import type { ContractStatistics as ContractStatisticsType } from '@/api/admin/contract';
import type { ContractStatus } from '../contract';
import { CONTRACT_STATUS_MAP } from '../contract';

export const ContractStatistics = () => {
  const [statistics, setStatistics] = useState<ContractStatisticsType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getContractStatistics();
      setStatistics(data);
    } catch (err) {
      setError('통계를 불러오는데 실패했습니다.');
      console.error('통계 로드 실패:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">통계를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error || !statistics) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-red-500">{error || '통계를 불러올 수 없습니다.'}</p>
      </div>
    );
  }

  // COMPLETED와 CANCELED 분리
  const completedCount = statistics.statusCounts['COMPLETED'] || 0;
  const canceledCount = statistics.statusCounts['CANCELED'] || 0;

  // 순서대로 정렬 (COMPLETED, CANCELED 제외)
  const statusOrder: ContractStatus[] = [
    'PENDING',
    'DECLINED',
    'WITHDRAWN',
    'ARTIST_SIGNED',
    'PAYMENT_PENDING',
    'PAYMENT_COMPLETED',
    'CANCELLATION_REQUESTED',
  ];

  const chartStatuses = statusOrder
    .map((status) => [status, statistics.statusCounts[status] || 0] as [ContractStatus, number])
    .filter(([status]) => statistics.statusCounts[status] !== undefined);

  // 평균값 계산
  const counts = chartStatuses.map(([, count]) => count);
  const avgCount =
    counts.length > 0 ? counts.reduce((sum, count) => sum + count, 0) / counts.length : 1;

  // 평균값을 기준으로 위아래 범위 설정 (평균이 중간에 오도록)
  const maxValue = Math.max(...counts, avgCount);
  const range = Math.max(maxValue - avgCount, avgCount) * 1.2; // 여유 공간 20%
  const chartMax = avgCount + range;
  const chartMin = Math.max(0, avgCount - range);

  const statusColors: Record<string, string> = {
    PENDING: '#3b82f6',
    DECLINED: '#ef4444',
    WITHDRAWN: '#64748b',
    ARTIST_SIGNED: '#8b5cf6',
    PAYMENT_PENDING: '#f59e0b',
    PAYMENT_COMPLETED: '#10b981',
    CANCELLATION_REQUESTED: '#ec4899',
  };

  return (
    <div className="space-y-8">
      {/* 세로 막대 그래프 */}
      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-8">상태별 계약 수</h3>

        <div className="flex items-end justify-around gap-4 h-96 px-4">
          {chartStatuses.map(([status, count], index) => {
            // 평균 기준으로 높이 계산 (0%~100% 범위에서 평균이 50%에 위치)
            const normalizedValue = ((count - chartMin) / (chartMax - chartMin)) * 100;
            const heightPercent = Math.max(5, Math.min(100, normalizedValue)); // 최소 5%, 최대 100%

            return (
              <div key={status} className="flex flex-col items-center flex-1 max-w-[120px]">
                {/* 개수 표시 */}
                <div className="mb-2 text-sm font-semibold text-gray-800">{count}건</div>

                {/* 막대 */}
                <div className="w-full bg-gray-100 rounded-t-lg overflow-hidden flex items-end relative h-80">
                  <div
                    className="w-full rounded-t-lg transition-all duration-1000 ease-out"
                    style={{
                      height: `${heightPercent}%`,
                      backgroundColor: statusColors[status] || '#64748b',
                      animation: `barGrowth 1s ease-out ${index * 0.1}s backwards`,
                    }}
                  />
                </div>

                {/* 상태 라벨 */}
                <div className="mt-3 text-center">
                  <p className="text-sm font-medium text-gray-700 whitespace-nowrap">
                    {CONTRACT_STATUS_MAP[status]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 완료/취소 계약 수 */}
      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <div className="grid grid-cols-2 gap-8">
          <div className="flex items-center justify-between p-6 bg-green-50 rounded-lg border border-green-200">
            <div>
              <p className="text-sm text-green-700 font-medium mb-1">완료된 계약수</p>
              <p className="text-3xl font-bold text-green-800">{completedCount}건</p>
            </div>
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>

          <div className="flex items-center justify-between p-6 bg-red-50 rounded-lg border border-red-200">
            <div>
              <p className="text-sm text-red-700 font-medium mb-1">취소된 계약수</p>
              <p className="text-3xl font-bold text-red-800">{canceledCount}건</p>
            </div>
            <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes barGrowth {
          from {
            height: 0%;
          }
        }
      `}</style>
    </div>
  );
};
