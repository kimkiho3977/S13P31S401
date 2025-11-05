import { useEffect, useState } from 'react';

import type { ReviewsResponse } from '@/types/review';
import { Pagination, ReviewCard, StarRating } from '../components';

const MyReviewsSection = () => {
  const [activeTab, setActiveTab] = useState<'received' | 'given'>('received');
  const [reviewsData, setReviewsData] = useState<ReviewsResponse['data'] | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  const pageSize = 10;

  const fetchReviews = async (page: number) => {
    setLoading(true);
    try {
      // TODO: Mock data를 실제 API로 대체하기
      const mockData: ReviewsResponse = {
        success: true,
        message: '사용자 리뷰 목록 조회를 성공했습니다.',
        data: {
          averageRating: 4.0,
          totalReviews: 10000,
          reviews: [
            {
              reviewId: 1,
              rating: 5,
              comment:
                '프로젝트 내내 소통이 원활했고 실력도 훌륭하셨습니다. 다음에도 함께하고 싶습니다!',
              createdAt: '2023-11-20T10:00:00Z',
              reviewer: {
                userId: 5,
                nickname:
                  '리더최리더최리더최리더최리더최리더최리더최리더최리리더최리더최리더최리더최리더최리더최리더최리더최리',
                // nickname: '리더최',
                profileImageUrl: 'https://picsum.photos/200',
              },
            },
            {
              reviewId: 2,
              rating: 4,
              comment: '좋았습니다.',
              createdAt: '2023-10-15T18:30:00Z',
              reviewer: {
                userId: 12,
                nickname: '기획자이',
                profileImageUrl: '',
              },
            },
            {
              reviewId: 3,
              rating: 4,
              comment:
                '만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다.만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대단히 반갑습니다. 만나서 대!',
              createdAt: '2023-10-15T18:30:00Z',
              reviewer: {
                userId: 12,
                nickname: '기획자이',
                profileImageUrl: 'https://picsum.photos/500',
              },
            },
          ],
          pageInfo: {
            page: page,
            size: pageSize,
            totalElements: 10000,
            totalPages: 1000,
          },
        },
      };

      // 실제 API 호출 예시
      // const response = await fetch(
      //   `/api/users/${userId}/reviews?page=${page}&size=${pageSize}`
      // );
      // const data = await response.json();

      setReviewsData(mockData.data);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews(currentPage);
  }, [currentPage, activeTab]);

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
              <span className="text-3xl font-bold">
                {reviewsData?.totalReviews.toLocaleString() || '0'}
              </span>
              <span className="text-sm text-green-600 font-medium">21% ↑</span>
            </div>
            <div className="text-xs text-gray-500 mt-1">리뷰 수 증가</div>
          </div>

          <div>
            <div className="text-sm text-gray-600 mb-1">평균 평점</div>
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold">{reviewsData?.averageRating || '0.0'}</span>
              <StarRating rating={Math.round(reviewsData?.averageRating || 0)} />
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
      ) : (
        <>
          <div>
            {reviewsData?.reviews.map((review) => (
              <ReviewCard
                key={review.reviewId}
                review={review}
                showReviewer={activeTab === 'received'}
              />
            ))}
          </div>

          {/* Pagination */}
          {reviewsData && reviewsData.pageInfo.totalPages > 1 && (
            <Pagination
              currentPage={reviewsData.pageInfo.page}
              totalPages={reviewsData.pageInfo.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  );
};

export default MyReviewsSection;
