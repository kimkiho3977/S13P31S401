import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import type { Member, ReviewGiven, ReviewReceived } from '@/types/review';

import StarRating from './StarRating';
import { formatKoreanDate } from '@/lib/dateUtils';
import { getDisplayMember } from '@/lib/reviewUtils';

// TODO: displayMember 를 review에 포함시키고, mode 혹은 displayMember 삭제하는 방향으로 리팩토링 고려
interface ReviewCardProps {
  review: ReviewGiven | ReviewReceived;
  profileToShow: 'reviewer' | 'reviewee';
}

// Main Review Card Component
const ReviewCard = ({ review, profileToShow }: ReviewCardProps) => {
  const displayMember = getDisplayMember(review, profileToShow);

  return (
    <Card className="p-6 bg-gray-50 gap-0 shadow-sm flex flex-col h-full w-full">
      <CardHeader className="px-0 pb-0">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-amber-700 flex items-center justify-center overflow-hidden shrink-0">
              {displayMember.profileImageUrl ? (
                <img
                  src={displayMember.profileImageUrl}
                  alt={displayMember.nickname}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-white text-2xl font-bold">
                  {displayMember.nickname.charAt(0)}
                </span>
              )}
            </div>
            <div className="flex-1">
              <CardTitle className="mb-1 line-clamp-2">{displayMember.nickname}</CardTitle>
              <CardDescription className="text-xs">
                {formatKoreanDate(review.createdAt)}
              </CardDescription>
            </div>
          </div>
          <div>
            <CardAction data-slot="card-action">
              <StarRating rating={review.rating} />
            </CardAction>
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-0 pt-4">
        <p className="text-sm leading-relaxed line-clamp-3">{review.comment}</p>
      </CardContent>
    </Card>
  );
};
export default ReviewCard;
