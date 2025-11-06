// src/hooks/useAuth.ts

import { useState } from 'react';
import { login, getMemberInfo, getMemberMe } from '@/api/auth';
import { tokenManager } from '@/lib/token';
import type { MemberInfo, StoredUserInfo } from '@/types/member';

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

  // 임시 로그인 (리더)
  const handleTempLeaderLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const accessToken = 'eyJhbGciOiJIUzI1NiJ9.eyJtZW1iZXJJZCI6Miwicm9sZSI6IkFSVElTVCIsImlhdCI6MTc2MjE1NjE2MSwiZXhwIjoxNzY0NzQ4MTYxLCJmaWQiOiI1YzZhN2I4Ny1jZjZhLTQ2OWUtYTdmYS0xOGU1MzBiNGQ3YWIiLCJzaWQiOiJlZjc3MDcxZi0yYTk3LTQxODEtOTk5Ny1lNjBiYjI0ZTgwNGUiLCJmdmVyIjoxfQ.ZKa5zSkkEk4Sgs6QHYQ2LD8vbZjGIn1qStNtajK_2z4';
      
      // 1. Access Token 저장
      tokenManager.setAccessToken(accessToken);
      
      // 2. /api/members/me 호출
      console.log('👤 임시 리더 정보 조회 중...');
      const memberMe = await getMemberMe();
      console.log('✅ 리더 정보 조회 성공:', memberMe);

      // 3. 로컬스토리지에 저장
      const userInfo: StoredUserInfo = {
        accessToken,
        nickname: memberMe.nickname,
        role: 'LEADER',
        profileImageUrl: memberMe.profileImageUrl,
      };
      
      localStorage.setItem('userInfo', JSON.stringify(userInfo));

      setIsLoading(false);
      return { success: true };
    } catch (err: any) {
      console.error('❌ 임시 리더 로그인 실패:', err);
      setError('임시 로그인에 실패했습니다.');
      setIsLoading(false);
      return { success: false, error: '임시 로그인에 실패했습니다.' };
    }
  };

  // 임시 로그인 (아티스트)
  const handleTempArtistLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const accessToken = 'eyJhbGciOiJIUzI1NiJ9.eyJtZW1iZXJJZCI6Mywicm9sZSI6IkFSVElTVCIsImlhdCI6MTc2MjE1NTUyOSwiZXhwIjoxNzY0NzQ3NTI5LCJmaWQiOiIzNTk2ODU2NC01N2YzLTQxODMtOWM4My1hYmRmMzViZTM5NWQiLCJzaWQiOiI4ZWYyM2FmYy1lNzQwLTQ5NzYtOTk1Ny00MzZlZmIwNzQyMTgiLCJmdmVyIjoxfQ.6n0xg2BDFMF_YYk5yR4ki15Ln0-mWNM_z4LiqHRAL9c';
      
      // 1. Access Token 저장
      tokenManager.setAccessToken(accessToken);
      
      // 2. /api/members/me 호출
      console.log('👤 임시 아티스트 정보 조회 중...');
      const memberMe = await getMemberMe();
      console.log('✅ 아티스트 정보 조회 성공:', memberMe);

      // 3. 로컬스토리지에 저장
      const userInfo: StoredUserInfo = {
        accessToken,
        nickname: memberMe.nickname,
        role: 'ARTIST',
        profileImageUrl: memberMe.profileImageUrl,
      };
      
      localStorage.setItem('userInfo', JSON.stringify(userInfo));

      setIsLoading(false);
      return { success: true };
    } catch (err: any) {
      console.error('❌ 임시 아티스트 로그인 실패:', err);
      setError('임시 로그인에 실패했습니다.');
      setIsLoading(false);
      return { success: false, error: '임시 로그인에 실패했습니다.' };
    }
  };

  // 로그아웃
  const handleLogout = () => {
    tokenManager.clearAll();
    localStorage.removeItem('memberInfo');
    localStorage.removeItem('userInfo');
    console.log('🚪 로그아웃 완료');
  };

  // 로그인 상태 확인
  const isAuthenticated = () => {
    const userInfo = getUserInfoFromStorage();
    return !!userInfo;
  };

  // 저장된 멤버 정보 가져오기
  const getMemberInfoFromStorage = (): MemberInfo | null => {
    const stored = localStorage.getItem('memberInfo');
    return stored ? JSON.parse(stored) : null;
  };

  // 저장된 사용자 정보 가져오기
  const getUserInfoFromStorage = (): StoredUserInfo | null => {
    const stored = localStorage.getItem('userInfo');
    return stored ? JSON.parse(stored) : null;
  };

  return {
    handleWeb3AuthLogin,
    handleTempLeaderLogin,
    handleTempArtistLogin,
    handleLogout,
    isAuthenticated: isAuthenticated(),
    isLoading,
    error,
    getMemberInfoFromStorage,
    getUserInfoFromStorage,
  };
};