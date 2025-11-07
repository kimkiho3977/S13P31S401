// src/api/auth.ts

import apiClient from './axios';
import type { LoginRequest, LoginResponse } from '@/types/auth';
import type { MemberInfo, MemberMeResponse } from '@/types/member';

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

// 내 정보 조회 API (신규 추가)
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

  // OAuth 로그인 (카카오, 구글 등)
  oauthLogin: async (provider: string, code: string) => {
    const response = await apiClient.post(`/auth/oauth/${provider}`, { code });
    return response.data;
  },

  // Web3 로그인
  web3Login: async (walletAddress: string) => {
    const response = await apiClient.post('/auth/web3-login', { walletAddress });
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
};