import { useEffect, useState } from 'react';

import { Button } from '@/components/ui';
import type { ReviewGiven, ReviewReceived } from '@/types/review';

import { ReviewCard } from './components';
import MOCK_REVIEW_DATA from './MOCK_REVIEWS_DATA.json';

const MyReviewsSection = () => {
  const [reviewsReceived, setReviewsReceived] = useState<ReviewReceived[]>([]);
  const [reviewsGiven, setReviewsGiven] = useState<ReviewGiven[]>([]);

  // TODO: 실제 리뷰 데이터로 교체
  useEffect(() => {
    setReviewsReceived(MOCK_REVIEW_DATA.data.reviewsReceived);
    setReviewsGiven(MOCK_REVIEW_DATA.data.reviewsGiven);
  }, []);

  const REVIEW_SECTIONS = [
    {
      key: 'reviewsReceived',
      title: '받은 리뷰',
      data: reviewsReceived,
      profileToShow: 'reviewer' as const,
    },
    {
      key: 'reviewsGiven',
      title: '작성한 리뷰',
      data: reviewsGiven,
      profileToShow: 'reviewee' as const,
    },
  ];

  return (
    // <div className="space-y-6 font-pretendard">
    <div className="flex-1 flex flex-col space-y-8 font-pretendard">
      {REVIEW_SECTIONS.map(({ key, title, data, profileToShow }) => {
        return (
          <div key={key}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">{title}</h3>
              <Button variant="link" size="sm" className="text-gray-500 cursor-pointer">
                모두 보기 &gt;
              </Button>
            </div>
            <div className="flex flex-wrap gap-4">
              {/* 받은/작성한 리뷰 최대 3개 */}
              {data.map((review) => {
                const { reviewId } = review;
                return (
                  <div key={reviewId} className="flex-1 flex-wrap">
                    <ReviewCard review={review} profileToShow={profileToShow} />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MyReviewsSection;
