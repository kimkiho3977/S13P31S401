// src/hooks/useAuth.ts

import { useState, useEffect } from 'react';
import { login, getMemberMe } from '@/api/auth';
import { tokenManager } from '@/lib/token';
import type { StoredUserInfo } from '@/types/member';
import { jwtDecode } from 'jwt-decode';

interface DecodedToken {
  memberId: number;
  role: 'LEADER' | 'ARTIST';
  iat: number;
  exp: number;
  fid: string;
  sid: string;
  fver: number;
}

export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // ✅ 반응형 상태로 변경
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const userInfo = localStorage.getItem('userInfo');
    return !!userInfo;
  });

  // ✅ localStorage 변경 감지
  useEffect(() => {
    const checkAuth = () => {
      const userInfo = localStorage.getItem('userInfo');
      setIsAuthenticated(!!userInfo);
    };

    // 초기 체크
    checkAuth();

    // storage 이벤트 리스너 (다른 탭에서의 변경 감지)
    window.addEventListener('storage', checkAuth);

    // 주기적 체크 (같은 탭 내에서의 변경 감지)
    const interval = setInterval(checkAuth, 100);

    return () => {
      window.removeEventListener('storage', checkAuth);
      clearInterval(interval);
    };
  }, []);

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

      // 3. Access Token 디코딩하여 memberId와 role 추출
      console.log('🔓 토큰 디코딩 중...');
      const decodedToken = jwtDecode<DecodedToken>(loginResponse.accessToken);
      console.log('✅ 디코딩 성공:', {
        memberId: decodedToken.memberId,
        role: decodedToken.role,
      });

      const { memberId, role } = decodedToken;

      // 4. 멤버 ID 저장
      tokenManager.setMemberId(memberId);

      // 5. /api/members/me 호출하여 프로필 정보 조회
      console.log('👤 멤버 정보 조회 중...');
      const memberMe = await getMemberMe();
      
      console.log('✅ 멤버 정보 조회 성공:', memberMe);

      // 6. userInfo에 모든 정보 저장
      const userInfo: StoredUserInfo & {
        memberId: number;
        biography: string;
      } = {
        accessToken: loginResponse.accessToken,
        memberId: memberId,
        nickname: memberMe.nickname,
        role: role,
        profileImageUrl: memberMe.profileImageUrl,
        biography: memberMe.biography,
      };
      
      localStorage.setItem('userInfo', JSON.stringify(userInfo));

      // ✅ 로그인 상태 즉시 업데이트
      setIsAuthenticated(true);

      console.log('💾 사용자 정보 저장 완료:', {
        memberId,
        nickname: memberMe.nickname,
        role,
      });

      setIsLoading(false);
      return {
        success: true,
        accessToken: loginResponse.accessToken,
        newUser: loginResponse.newUser,
        memberInfo: memberMe,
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
    localStorage.removeItem('userInfo');
    // ✅ 로그아웃 상태 즉시 업데이트
    setIsAuthenticated(false);
    console.log('🚪 로그아웃 완료');
  };

  // 저장된 사용자 정보 가져오기
  const getUserInfoFromStorage = (): (StoredUserInfo & {
    memberId?: number;
    biography?: string;
  }) | null => {
    const stored = localStorage.getItem('userInfo');
    return stored ? JSON.parse(stored) : null;
  };

  return {
    handleWeb3AuthLogin,
    handleLogout,
    isAuthenticated, // ✅ 이제 반응형 상태
    isLoading,
    error,
    getUserInfoFromStorage,
  };
};
