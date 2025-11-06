// src/api/auth.ts

import apiClient from './axios';
import type { LoginRequest, LoginResponse } from '@/types/auth';
import type { MemberInfo } from '@/types/member';

// 로그인 API
export const login = async (idToken: string, walletAddress: string): Promise<LoginResponse> => {
  const loginRequest: LoginRequest = {
    idToken,
    walletAddress
  };

  const response = await apiClient.post<LoginResponse>('/auth/login', loginRequest);

  return response.data;
};

// 멤버 정보 조회 API
export const getMemberInfo = async (memberId: number): Promise<MemberInfo> => {
  const response = await apiClient.get<MemberInfo>(`/members/${memberId}`);
  
  return response.data;
};