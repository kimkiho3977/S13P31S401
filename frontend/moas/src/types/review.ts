export interface ReviewBase {
  reviewId: number;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ReviewGiven extends ReviewBase {
  reviewee: {
    userId: number;
    nickname: string;
    profileImageUrl?: string;
  };
}

export interface ReviewReceived extends ReviewBase {
  reviewer: {
    userId: number;
    nickname: string;
    profileImageUrl?: string;
  };
}

export interface Member {
  userId: number;
  nickname: string;
  profileImageUrl?: string;
}

export interface Review {
  reviewId: number;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer?: Member;
  reviewee?: Member;
}

export interface ReviewsResponse {
  success: boolean;
  message: string;
  data: {
    averageRating: number;
    totalReviews: number;
    reviews: Review[];
    pageInfo: {
      page: number;
      size: number;
      totalElements: number;
      totalPages: number;
    };
  };
}
