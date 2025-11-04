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
