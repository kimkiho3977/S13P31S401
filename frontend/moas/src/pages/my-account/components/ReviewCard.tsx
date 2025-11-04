import { useState } from 'react';

import { Card, CardContent } from '@/components/ui';
import type { Review } from '@/types/review';

import StarRating from './StarRating';

const ReviewCard = ({ review, showReviewer }: { review: Review; showReviewer: boolean }) => {
  const [expanded, setExpanded] = useState(false);
  const member = showReviewer ? review.reviewer : review.reviewee;
  const shouldTruncate = review.comment.length > 300 || review.comment.split('\n').length > 6;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
  };

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength);
  };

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
          {/* Profile Image */}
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
            {/* Header */}
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-base mb-1 truncate">
                  {truncateText(member?.nickname || 'Unknown', 50)}
                </h3>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <span>총 지출: ${200}</span>
                  <span>총 리뷰수: {14}</span>
                </div>
              </div>
              <div className="ml-4 flex flex-col items-end gap-2">
                <StarRating rating={review.rating} />
                <span className="text-sm text-gray-500">{formatDate(review.createdAt)}</span>
              </div>
            </div>

            {/* Review Content */}
            <div className="mt-4">
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{getDisplayComment()}</p>
              {shouldTruncate && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="text-sm text-blue-600 hover:text-blue-800 mt-2 font-medium"
                >
                  {expanded ? '더 보기' : '접기'}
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

// import {
//   Card,
//   CardAction,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from '@/components/ui';
// import type { ReviewGiven, ReviewReceived } from '@/types/review';
// import { formatKoreanDate } from '@/lib/dateUtils';
// import { getDisplayMember } from '@/lib/reviewUtils';

// import StarRating from './StarRating';
// import { truncateText } from '@/lib/stringUtils';

// // TODO: displayMember 를 review에 포함시키고, mode 혹은 displayMember 삭제하는 방향으로 리팩토링 고려
// interface ReviewCardProps {
//   review: ReviewGiven | ReviewReceived;
//   profileToShow: 'reviewer' | 'reviewee';
// }

// // Main Review Card Component
// const ReviewCard = ({ review, profileToShow }: ReviewCardProps) => {
//   const displayMember = getDisplayMember(review, profileToShow);

//   const { rating, comment, createdAt } = review;
//   const { nickname, profileImageUrl } = displayMember;

//   return (
//     <Card className="p-6 bg-gray-50 gap-0 shadow-sm flex flex-col h-full w-full">
//       <CardHeader className="px-0 pb-0">
//         <div className="flex items-center justify-between w-full">
//           <div className="flex items-center gap-3">
//             <div className="w-12 h-12 rounded-full bg-amber-700 flex items-center justify-center overflow-hidden shrink-0">
//               {profileImageUrl ? (
//                 <img src={profileImageUrl} alt={nickname} className="w-full h-full object-cover" />
//               ) : (
//                 <span className="text-white text-2xl font-bold">{nickname.charAt(0)}</span>
//               )}
//             </div>
//             <div className="flex-1">
//               <CardTitle className="mb-1 line-clamp-2">{truncateText(nickname, 10)}</CardTitle>
//               <CardDescription className="text-xs">{formatKoreanDate(createdAt)}</CardDescription>
//             </div>
//           </div>
//           <div>
//             <CardAction data-slot="card-action">
//               <StarRating rating={rating} />
//             </CardAction>
//           </div>
//         </div>
//       </CardHeader>

//       <CardContent className="px-0 pt-4">
//         <p className="text-sm leading-relaxed line-clamp-3">{comment}</p>
//       </CardContent>
//     </Card>
//   );

//   // return (
//   //   <Card className="flex flex-col justify-between p-6 bg-gray-50 shadow-sm h-full w-full">
//   //     <CardHeader className="px-0 pb-0">
//   //       <div className="flex flex-wrap items-center justify-between gap-3">
//   //         <div className="flex items-center gap-3 min-w-0">
//   //           <div className="w-12 h-12 rounded-full bg-amber-700 flex items-center justify-center overflow-hidden shrink-0">
//   //             {profileImageUrl ? (
//   //               <img
//   //                 src={profileImageUrl}
//   //                 alt={nickname}
//   //                 className="w-full h-full object-cover"
//   //               />
//   //             ) : (
//   //               <span className="text-white text-2xl font-bold">
//   //                 {nickname.charAt(0)}
//   //               </span>
//   //             )}
//   //           </div>
//   //           <div className="flex-1 min-w-0">
//   //             <CardTitle className="mb-1 truncate">{nickname}</CardTitle>
//   //             <CardDescription className="text-xs">
//   //               {formatKoreanDate(createdAt)}
//   //             </CardDescription>
//   //           </div>
//   //         </div>
//   //         <CardAction data-slot="card-action" className="shrink-0">
//   //           <StarRating rating={rating} />
//   //         </CardAction>
//   //       </div>
//   //     </CardHeader>

//   //     <CardContent className="px-0 pt-4">
//   //       <p className="text-sm leading-relaxed line-clamp-3">{comment}</p>
//   //     </CardContent>
//   //   </Card>
//   // );
// };
// export default ReviewCard;
