// src/hooks/useAuth.ts

import { useState } from 'react';
import { login, getMemberInfo } from '@/api/auth';
import { tokenManager } from '@/lib/token';
import type { MemberInfo } from '@/types/member';

export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Web3Auth 로그인 후 백엔드 로그인 및 멤버 정보 저장
  const handleWeb3AuthLogin = async (idToken: string, walletAddress: string) => {
    setIsLoading(true);
    setError(null);

    try {
      // 1. 백엔드 로그인 API 호출
      console.log('🔐 로그인 API 호출 중...');
      const loginResponse = await login(idToken, walletAddress);
      
      console.log('✅ 로그인 성공:', {
        accessToken: loginResponse.accessToken.substring(0, 20) + '...',
        newUser: loginResponse.newUser,
      });

      // 2. Access Token 저장
      tokenManager.setAccessToken(loginResponse.accessToken);

      // 3. 멤버 ID 하드코딩 (임시)
      const memberId = 1; // TODO: API 수정 후 실제 memberId 사용
      tokenManager.setMemberId(memberId);

      // 4. 멤버 정보 조회 API 호출
      console.log('👤 멤버 정보 조회 중...');
      const memberInfo: MemberInfo = await getMemberInfo(memberId);
      
      console.log('✅ 멤버 정보 조회 성공:', memberInfo);

      // 5. 멤버 정보 localStorage에 저장
      localStorage.setItem('memberInfo', JSON.stringify(memberInfo));

      setIsLoading(false);
      return {
        success: true,
        accessToken: loginResponse.accessToken,
        newUser: loginResponse.newUser,
        memberInfo,
      };
    } catch (err: any) {
      console.error('❌ 로그인 실패:', err);
      setError(err.response?.data?.message || '로그인에 실패했습니다.');
      setIsLoading(false);
      return {
        success: false,
        error: err.response?.data?.message || '로그인에 실패했습니다.',
      };
    }
  };

  // 로그아웃
  const handleLogout = () => {
    tokenManager.clearAll();
    localStorage.removeItem('memberInfo');
    console.log('🚪 로그아웃 완료');
  };

  // 로그인 상태 확인
  const isAuthenticated = tokenManager.isAuthenticated();

  // 저장된 멤버 정보 가져오기
  const getMemberInfoFromStorage = (): MemberInfo | null => {
    const stored = localStorage.getItem('memberInfo');
    return stored ? JSON.parse(stored) : null;
  };

  return {
    handleWeb3AuthLogin,
    handleLogout,
    isAuthenticated,
    isLoading,
    error,
    getMemberInfoFromStorage,
  };
};