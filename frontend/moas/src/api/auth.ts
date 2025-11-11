// src/api/auth.ts

import apiClient from './axios';
import type { LoginRequest, LoginResponse } from '@/types/auth';
import type { MemberMeResponse } from '@/types/member';

// 로그인 API
export const login = async (idToken: string, walletAddress: string): Promise<LoginResponse> => {
  const loginRequest: LoginRequest = {
    idToken,
    walletAddress
  };

  const response = await apiClient.post<LoginResponse>('/auth/login', loginRequest);

  return response.data;
};

// 내 정보 조회 API
export const getMemberMe = async (): Promise<MemberMeResponse> => {
  const response = await apiClient.get<MemberMeResponse>('/members/me');
  
  return response.data;
};

// ==================== Auth API ====================
export const authAPI = {
  // 로그인
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/login', data);
    return response.data;
  },

  // 로그아웃
  logout: async () => {
    await apiClient.post('/auth/logout');
  },

  // 현재 사용자 정보 조회
  getMe: async (): Promise<MemberMeResponse> => {
    const response = await apiClient.get<MemberMeResponse>('/members/me');
    return response.data;
  },

  // 토큰 갱신
  refresh: async (): Promise<{ accessToken: string }> => {
    const response = await apiClient.post<{ accessToken: string }>('/auth/refresh');
    return response.data;
  },
};