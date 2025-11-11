// src/types/member.ts

// src/types/member.ts

export interface MemberInfo {
  memberId: number;
  nickname: string;
  walletAddress: string;
  email: string;
  role: 'LEADER' | 'ARTIST' | 'PENDING'; // ✅ PENDING 추가
  profileImageUrl?: string;
  biography?: string;
}

export interface MemberMeResponse {
  profileImageUrl: string | null;
  nickname: string;
  biography: string;
  phoneNumber?: string;
  appliedProjectCount: number;
  inProgressProjectCount: number;
  completedProjectCount: number;
  inProgressProjectThumbnails: string[];
  interestedProjectThumbnails?: string[];
}

export interface StoredUserInfo {
  accessToken: string;
  nickname: string;
  role: 'LEADER' | 'ARTIST' | 'PENDING'; // ✅ PENDING 추가
  profileImageUrl: string | null;
}