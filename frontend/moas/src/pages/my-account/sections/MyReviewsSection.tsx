import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import type { ReviewsResponse } from '@/types/review';

import { Pagination, ReviewCard, StarRating } from '../components';

const MyReviewsSection = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  // Read query params
  const tabParam = (searchParams.get('tab') as 'received' | 'given') || 'received';
  const pageParam = Number(searchParams.get('page')) || 0;

  const [activeTab, setActiveTab] = useState<'received' | 'given'>(tabParam);
  const [reviews, setReviews] = useState<ReviewsResponse['data'] | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(pageParam);

  // console.log('activeTab: ', activeTab);
  // console.log('reviews', JSON.stringify(reviews, null, 2));

  const pageSize = 10;

  const fetchReviews = async (tab: 'received' | 'given', page: number) => {
    setLoading(true);
    try {
      // const res = await userAPI.getMyReviews(page, pageSize);
      // TODO: Mock data를 실제 API로 대체하기
      // Simulate API delay
      // await new Promise((resolve) => setTimeout(resolve, 1000));

      // // TODO: data에 프로젝트명, 기간 (시작일, 종료일) 추가하기 - 11/10/2025 1:07pm
      const mockReceivedData: ReviewsResponse = {
        success: true,
        message: '사용자 리뷰 목록 조회를 성공했습니다.',
        data: {
          page,
          size: pageSize,
          total: 2,
          averageRating: 4.5,
          items: [
            {
              id: 3,
              contractId: 2,
              reviewerMemberId: 3,
              revieweeMemberId: 2,
              rating: 4,
              comment: '마감 기한을 잘 지켜주셔서 좋았습니다.',
              createdAt: 1762716572.0,
              contractTitle: 'dd',
              contractStartAt: 1762722740.0,
              contractEndAt: 1764450740.0,
            },
            // {
            //   id: 1,
            //   contractId: 1,
            //   reviewerMemberId: 1,
            //   revieweeMemberId: 2,
            //   rating: 5,
            //   comment:
            //     '프로젝트 내내 소통이 원활했고 실력도 훌륭하셨습니다. 다음에도 함께하고 싶습니다!',
            //   createdAt: 1762716384.0,
            //   contractTitle: 'ㅇㅇ',
            //   contractStartAt: 1762722740.0,
            //   contractEndAt: 1764450740.0,
            // },
          ],
        },
      };

      const mockGivenData: ReviewsResponse = {
        success: true,
        message: '작성한 리뷰 조회 성공',
        data: {
          page: 1,
          size: 10,
          total: 2,
          averageRating: 4.5,
          items: [
            {
              id: 3,
              contractId: 2,
              reviewerMemberId: 2,
              revieweeMemberId: 6,
              rating: 4,
              comment: '리더님이 정말 리더십이 강하셨습니다!.',
              createdAt: 1762716572.0,
              contractTitle: 'lorem ipsum',
              contractStartAt: 1762722740.0,
              contractEndAt: 1764450740.0,
            },
            // {
            //   id: 1,
            //   contractId: 1,
            //   reviewerMemberId: 2,
            //   revieweeMemberId: 7,
            //   rating: 5,
            //   comment:
            //     '다음에 또 참여하고 싶어요! 다음에 또 참여하고 싶어요! 다음에 또 참여하고 싶어요!',
            //   createdAt: 1762716384.0,
            //   contractTitle: '버스킹 인 홍대',
            //   contractStartAt: 1762722740.0,
            //   contractEndAt: 1764450740.0,
            // },
          ],
        },
      };

      // 실제 API 호출 예시
      // const response = await apiClient.get(
      //   `/members/me/reviews?type=${tab === 'given' ? 'sent' : 'received'}&page=${page}&size=${pageSize}`,
      // );

      // console.log('response.data: ', JSON.stringify(response.data, null, 2));

      const data = tab === 'received' ? mockReceivedData.data : mockGivenData.data;
      // setReviews(response.data.items);
      setReviews(data);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews(activeTab, currentPage);
  }, [activeTab, currentPage]);

  // Keep state in sync with URL
  useEffect(() => {
    setSearchParams({ tab: activeTab, page: currentPage.toString() });
  }, [activeTab, currentPage, setSearchParams]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: 'received' | 'given') => {
    setActiveTab(tab);
    setCurrentPage(0);
  };

  return (
    <div className="flex-1 flex flex-col space-y-8">
      {/* 헤더 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-6">내 리뷰</h1>

        {/* 리뷰 통계 */}
        <div className="flex gap-8 mb-6">
          <div>
            <div className="text-sm text-gray-600 mb-1">총 리뷰수</div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">{reviews?.total.toLocaleString() || '0'}</span>
              <span className="text-sm text-green-600 font-medium">21% ↑</span>
            </div>
            <div className="text-xs text-gray-500 mt-1">리뷰 수 증가</div>
          </div>

          <div>
            <div className="text-sm text-gray-600 mb-1">평균 평점</div>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold">
                {reviews?.averageRating.toFixed(1) || '0.0'}
              </span>
              <StarRating rating={reviews?.averageRating || 0} />
            </div>
            <div className="text-xs text-gray-500 mt-1">전체 평균 평점</div>
          </div>
        </div>

        {/* 리뷰 탭 (받은 리뷰 / 작성한 리뷰) */}
        <div className="flex gap-4 border-b">
          <button
            onClick={() => handleTabChange('received')}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'received'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            받은 리뷰
          </button>
          <button
            onClick={() => handleTabChange('given')}
            className={`px-4 py-2 font-medium border-b-2 transition-colors ${
              activeTab === 'given'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            작성한 리뷰
          </button>
        </div>
      </div>

      {/* 리뷰 목록 */}
      {loading ? (
        <div className="text-center py-12">로딩 중...</div>
      ) : reviews?.items.length ? (
        <>
          <div className="divide-y divide-gray-200">
            {reviews?.items.map((item) => (
              <ReviewCard
                key={item.id}
                review={item}
                profileInfoUserId={
                  activeTab === 'received' ? item.reviewerMemberId : item.revieweeMemberId
                }
                showReviewer={activeTab === 'received'}
              />
            ))}
          </div>

          {/* Pagination */}
          {reviews && reviews.total > 1 && (
            <Pagination
              currentPage={reviews.page}
              totalPages={reviews.total}
              onPageChange={handlePageChange}
            />
          )}
        </>
      ) : (
        <div className="text-center py-20 text-gray-500">리뷰가 없습니다.</div>
      )}
    </div>
  );
};

export default MyReviewsSection;
