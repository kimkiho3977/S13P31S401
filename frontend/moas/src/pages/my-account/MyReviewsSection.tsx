import { useEffect, useState } from 'react';

import { Button } from '@/components/ui';
import type { ReviewGiven, ReviewReceived } from '@/types/review';

import { ReviewCard } from './components';
import MOCK_REVIEW_DATA from './MOCK_REVIEWS_DATA.json';

interface ReviewSection {
  key: string;
  title: string;
  reviews: (ReviewGiven | ReviewReceived)[];
  profileToShow: 'reviewer' | 'reviewee';
}

const MyReviewsSection = () => {
  const [reviewsReceived, setReviewsReceived] = useState<ReviewReceived[]>([]);
  const [reviewsGiven, setReviewsGiven] = useState<ReviewGiven[]>([]);

  // TODO: 실제 리뷰 데이터로 교체
  useEffect(() => {
    const { reviewsReceived, reviewsGiven } = MOCK_REVIEW_DATA.data;
    setReviewsReceived(reviewsReceived);
    setReviewsGiven(reviewsGiven);
  }, []);

  const reviewSections: ReviewSection[] = [
    { key: 'received', title: '받은 리뷰', reviews: reviewsReceived, profileToShow: 'reviewer' },
    { key: 'given', title: '작성한 리뷰', reviews: reviewsGiven, profileToShow: 'reviewee' },
  ];

  return (
    // <div className="space-y-6 font-pretendard">
    <div className="flex-1 flex flex-col space-y-8 font-pretendard">
      {reviewSections.map(({ key, title, reviews, profileToShow }) => {
        return (
          <section key={key}>
            <header className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">{title}</h3>
              <Button variant="link" size="sm" className="text-gray-500 cursor-pointer">
                모두 보기 &gt;
              </Button>
            </header>

            <div className="flex flex-wrap gap-4">
              {/* 받은/작성한 리뷰 최대 3개 */}
              {reviews.map((review) => {
                const { reviewId } = review;
                return (
                  <div key={reviewId} className="flex-1 flex-wrap">
                    <ReviewCard review={review} profileToShow={profileToShow} />
                  </div>
                );
              })}
            </div>

            {/* <div className="grid grid-cols-3 gap-4">
              {reviews.slice(0, 3).map((review) => (
                <ReviewCard key={review.reviewId} review={review} profileToShow={profileToShow} />
              ))}
            </div> */}
          </section>
        );
      })}
    </div>
  );
};

export default MyReviewsSection;
