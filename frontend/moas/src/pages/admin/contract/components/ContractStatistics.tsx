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

  const total = Object.values(statistics.statusCounts).reduce((sum, count) => sum + count, 0);
  const statusColors = [
    '#3b82f6',
    '#8b5cf6',
    '#ec4899',
    '#f59e0b',
    '#10b981',
    '#06b6d4',
    '#6366f1',
    '#ef4444',
    '#64748b',
  ];

  const statusEntries = Object.entries(statistics.statusCounts) as [ContractStatus, number][];
  let cumulativePercent = 0;

  return (
    <div className="space-y-8">
      {/* 원형 차트 */}
      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-8">계약 상태별 분포</h3>

        <div className="flex items-center justify-center mb-12">
          <div className="relative w-80 h-80">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="80" fill="none" stroke="#f3f4f6" strokeWidth="40" />

              {statusEntries.map(([status, count], index) => {
                const percent = total > 0 ? (count / total) * 100 : 0;
                const dashArray = (percent / 100) * 502.65;
                const dashOffset = -(cumulativePercent / 100) * 502.65;
                cumulativePercent += percent;

                return (
                  <circle
                    key={status}
                    cx="100"
                    cy="100"
                    r="80"
                    fill="none"
                    stroke={statusColors[index]}
                    strokeWidth="40"
                    strokeDasharray={`${dashArray} 502.65`}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-1000 ease-out"
                    style={{ animation: `dashAnimation 1s ease-out ${index * 0.1}s backwards` }}
                  />
                );
              })}
            </svg>

            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-1">전체 계약</p>
                <p className="text-4xl font-bold text-gray-800">{total}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 범례 */}
        <div className="grid grid-cols-3 gap-4">
          {statusEntries.map(([status, count], index) => (
            <div key={status} className="flex items-center gap-3">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: statusColors[index] }}
              />
              <div>
                <p className="text-sm font-medium text-gray-700">{CONTRACT_STATUS_MAP[status]}</p>
                <p className="text-xs text-gray-500">{count}건</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 막대 그래프 */}
      <div className="bg-white rounded-xl border border-gray-200 p-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-8">상태별 계약 수</h3>

        <div className="space-y-4">
          {statusEntries.map(([status, count], index) => {
            const percent = total > 0 ? (count / total) * 100 : 0;

            return (
              <div key={status}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    {CONTRACT_STATUS_MAP[status]}
                  </span>
                  <span className="text-sm font-semibold text-gray-800">{count}건</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-8 overflow-hidden">
                  <div
                    className="h-full rounded-full flex items-center justify-end pr-3 text-white text-sm font-semibold transition-all duration-1000 ease-out"
                    style={{
                      width: `${percent}%`,
                      backgroundColor: statusColors[index],
                      animation: `barAnimation 1s ease-out ${index * 0.05}s backwards`,
                    }}
                  >
                    {percent > 10 && `${percent.toFixed(1)}%`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes dashAnimation {
          from {
            stroke-dasharray: 0 502.65;
          }
        }
        @keyframes barAnimation {
          from {
            width: 0%;
          }
        }
      `}</style>
    </div>
  );
};
