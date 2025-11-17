import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import apiClient from '@/api/axios';
import { useAuth } from '@/hooks/useAuth';
import type { Pagination, Summary, Transaction, TransactionsResponse } from '@/types/account';
import { formatFullDateAndTime } from '@/lib/dateUtils';
import { formatAmount } from '@/lib/numberUtils';

const AccountSection = () => {
  const { getUserInfoFromStorage } = useAuth();
  const userInfo = getUserInfoFromStorage();
  const role = userInfo?.role;

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
  });

  const [currentPage, setCurrentPage] = useState(0);

  // 거래 내역 조회
  const fetchTransactions = async (page: number = 0) => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get<TransactionsResponse>('/members/me/transactions', {
        params: {
          page,
          size: 10,
        },
      });
      console.log('response.data:', JSON.stringify(response.data, null, 2));

      const { summary, transactions, pagination } = response.data;

      setSummary(summary);
      setTransactions(transactions);
      setPagination(pagination);
      setCurrentPage(page);
    } catch (err: any) {
      console.error('Failed to fetch transactions:', err);
      setError(err.response?.data?.message || '거래 내역을 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions(0);
  }, []);

  // 페이지 변경 핸들러
  const handlePageChange = (newPage: number) => {
    if (newPage >= 0 && newPage < pagination.totalPages) {
      fetchTransactions(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // 거래 타입에 따른 배지 스타일
  const getTypeBadge = (type: string) => {
    const badges: Record<string, { text: string; color: string }> = {
      payment: { text: '결제', color: 'bg-blue-100 text-blue-700' },
      refund: { text: '환불', color: 'bg-red-100 text-red-700' },
      settlement: { text: '정산', color: 'bg-green-100 text-green-700' },
    };
    return badges[type] || { text: '기타', color: 'bg-gray-100 text-gray-700' };
  };

  // 페이지 번호 배열 생성
  const getPageNumbers = () => {
    const pages = [];
    const showPages = 5;
    let startPage = Math.max(0, currentPage - Math.floor(showPages / 2));
    let endPage = Math.min(pagination.totalPages - 1, startPage + showPages - 1);

    if (endPage - startPage < showPages - 1) {
      startPage = Math.max(0, endPage - showPages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary-yellow border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">거래 내역을 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => fetchTransactions(0)}
            className="px-4 py-2 bg-primary-yellow text-white rounded-lg hover:bg-blue-600"
          >
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col space-y-6 font-pretendard">
      {/* 요약 정보 카드 */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold mb-4">거래 요약</h2>

        {role === 'LEADER' && summary?.leaderSummary && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">총 결제 금액</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatAmount(summary.leaderSummary.totalPaymentAmount)}원
              </p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">총 환불 금액</p>
              <p className="text-2xl font-bold text-red-600">
                {formatAmount(summary.leaderSummary.totalRefundAmount)}원
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">실 결제 금액</p>
              <p className="text-2xl font-bold text-green-600">
                {formatAmount(summary.leaderSummary.totalAmount)}원
              </p>
            </div>
          </div>
        )}

        {role === 'ARTIST' && summary?.artistSummary && (
          <div className="p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">총 정산 금액</p>
            <p className="text-2xl font-bold text-green-600">
              {formatAmount(summary.artistSummary.totalAmount)}원
            </p>
          </div>
        )}
      </div>

      {/* 거래 내역 목록 */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold">거래 내역</h2>
          <p className="text-sm text-gray-600 mt-1">
            총 {formatAmount(pagination.totalElements)}건의 거래 내역
          </p>
        </div>

        {transactions.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500">거래 내역이 없습니다.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {transactions.map((transaction) => {
              const badge = getTypeBadge(transaction.type);
              return (
                <div
                  key={transaction.transactionId}
                  className="p-6 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${badge.color}`}
                        >
                          {badge.text}
                        </span>
                        <span className="text-sm text-gray-500">
                          {formatFullDateAndTime(transaction.createdAt)}
                        </span>
                      </div>
                      <p className="text-base font-medium text-gray-900 mb-1">
                        {transaction.description}
                      </p>
                      <p className="text-sm text-gray-600">거래 ID: {transaction.transactionId}</p>
                    </div>
                    <div className="text-right ml-4">
                      <p
                        className={`text-xl font-bold ${
                          transaction.type === 'refund'
                            ? 'text-red-600'
                            : transaction.type === 'settlement'
                              ? 'text-green-600'
                              : 'text-blue-600'
                        }`}
                      >
                        {transaction.type === 'refund' ? '-' : '+'}
                        {formatAmount(transaction.amount)}원
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 페이지네이션 */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pb-8">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 0}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {getPageNumbers().map((page) => (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              className={`px-4 py-2 rounded-lg border border-gray-200 transition-colors ${
                currentPage === page
                  ? 'bg-primary-yellow text-white border-primary-yellow'
                  : 'hover:bg-gray-50'
              }`}
            >
              {page + 1}
            </button>
          ))}

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage >= pagination.totalPages - 1}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default AccountSection;
