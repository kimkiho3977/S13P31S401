// src/api/axios.ts

import axios, { AxiosError } from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { tokenManager } from '@/lib/token';

// Axios 인스턴스 생성
const apiClient: AxiosInstance = axios.create({
  baseURL: '/api', // Vite 프록시 사용
  timeout: 60000, // 60초 (AI 설명 생성 등 시간이 오래 걸리는 요청 대응)
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터: Access Token 자동 첨부
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenManager.getAccessToken();
    
    // Authorization 헤더에 토큰 추가
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// 응답 인터셉터: 에러 처리
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    // 401 Unauthorized: 토큰 만료 또는 유효하지 않음
    if (error.response?.status === 401) {
      console.error('Unauthorized: Token expired or invalid');
      tokenManager.clearAll();
      // 필요시 로그인 페이지로 리다이렉트
      // window.location.href = '/login';
    }
    
    // 403 Forbidden
    if (error.response?.status === 403) {
      console.error('Forbidden: Access denied');
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;