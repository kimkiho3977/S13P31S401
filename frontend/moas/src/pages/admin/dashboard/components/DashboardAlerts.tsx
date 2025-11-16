// src/pages/admin/dashboard/components/DashboardAlerts.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { getContractList } from '@/api/admin/contract';
import { getAdminInquiryList } from '@/api/admin/inquiry';

export const DashboardAlerts = () => {
  const navigate = useNavigate();
  const [cancellationCount, setCancellationCount] = useState(0);
  const [pendingInquiryCount, setPendingInquiryCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      setIsLoading(true);

      const [contractData, inquiryData] = await Promise.all([
        getContractList(1, 100, 'CANCELLATION_REQUESTED'),
        getAdminInquiryList(0, 100),
      ]);

      setCancellationCount(contractData.content.length);
      setPendingInquiryCount(
        inquiryData.content.filter((inquiry) => inquiry.status === 'PENDING').length,
      );
    } catch (err) {
      console.error('알림 데이터 로드 실패:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancellationClick = () => {
    navigate('/admin/contract', { state: { statusFilter: 'cancellation' } });
  };

  const handleInquiryClick = () => {
    navigate('/admin/inquiry', { state: { activeTab: 'pending' } });
  };

  if (isLoading) {
    return null;
  }

  if (cancellationCount === 0 && pendingInquiryCount === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      {/* 취소 요청 알림 */}
      {cancellationCount > 0 && (
        <button
          onClick={handleCancellationClick}
          className="bg-red-50 border-2 border-red-200 rounded-xl p-6 hover:bg-red-100 transition-colors text-left relative overflow-hidden group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="p-3 bg-red-100 rounded-lg">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <div className="absolute -top-1 -right-1">
                  <span className="relative flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500"></span>
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm text-red-600 font-medium mb-1">취소 요청</p>
                <p className="text-3xl font-bold text-red-700">{cancellationCount}</p>
              </div>
            </div>
            <div className="text-red-600 group-hover:translate-x-1 transition-transform">→</div>
          </div>
        </button>
      )}

      {/* 답변 대기 문의 알림 */}
      {pendingInquiryCount > 0 && (
        <button
          onClick={handleInquiryClick}
          className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6 hover:bg-blue-100 transition-colors text-left relative overflow-hidden group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <AlertCircle className="w-6 h-6 text-blue-600" />
                </div>
                <div className="absolute -top-1 -right-1">
                  <span className="relative flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-blue-500"></span>
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm text-blue-600 font-medium mb-1">답변 대기 문의</p>
                <p className="text-3xl font-bold text-blue-700">{pendingInquiryCount}</p>
              </div>
            </div>
            <div className="text-blue-600 group-hover:translate-x-1 transition-transform">→</div>
          </div>
        </button>
      )}
    </div>
  );
};
