import { useState } from 'react';

import { Card, CardContent } from '@/components/ui';
import type { Review } from '@/types/review';
import { formatKoreanDate } from '@/lib/dateUtils';
import { truncateText } from '@/lib/stringUtils';

import StarRating from './StarRating';

interface ReviewCardProps {
  review: Review;
  showReviewer: boolean;
}

const ReviewCard = ({ review, showReviewer }: ReviewCardProps) => {
  const [expanded, setExpanded] = useState(false);

  const { comment, reviewer, reviewee } = review;

  const member = showReviewer ? reviewer : reviewee;
  const shouldTruncate = comment.length > 300 || comment.split('\n').length > 6;

  const getDisplayComment = () => {
    if (!shouldTruncate || expanded) return review.comment;

    const lines = review.comment.split('\n').slice(0, 6).join('\n');
    if (lines.length > 300) {
      return lines.slice(0, 300);
    }
    return lines;
  };

  return (
    <Card className="p-6 mb-4">
      <CardContent className="p-0">
        <div className="flex items-start gap-4 mb-4">
          {/* 프로필 사진 */}
          <div className="w-16 h-16 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden shrink-0">
            {member?.profileImageUrl ? (
              <img
                src={member.profileImageUrl}
                alt={member.nickname}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-white text-2xl font-semibold">
                {member?.nickname?.charAt(0) || '?'}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            {/* 헤더 */}
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-base mb-1 truncate">
                  {truncateText(member?.nickname || 'Unknown', 20)}
                </h3>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <span>총 지출: {200000}원</span>
                  <span>총 리뷰수: {14}</span>
                </div>
              </div>
              <div className="ml-4 flex flex-col items-end gap-2">
                <StarRating rating={review.rating} />
                <span className="text-sm text-gray-500">{formatKoreanDate(review.createdAt)}</span>
              </div>
            </div>

            {/* 리뷰 내용 */}
            <div className="mt-4">
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{getDisplayComment()}</p>
              {shouldTruncate && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="text-sm text-blue-600 hover:text-blue-800 mt-2 font-medium"
                >
                  {expanded ? '접기' : '더 보기'}
                </button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ReviewCard;