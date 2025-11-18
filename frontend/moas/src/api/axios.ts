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

// 리프레시 진행 중 플래그
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: AxiosError | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  failedQueue = [];
};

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
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    
    // 401 Unauthorized: 토큰 만료 또는 유효하지 않음
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // 이미 리프레시 진행 중이면 대기열에 추가
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => {
            return apiClient(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // 토큰 갱신 시도
        const response = await axios.post<{ accessToken: string }>('/api/auth/refresh', {}, {
          withCredentials: true,
        });
        
        const newAccessToken = response.data.accessToken;
        tokenManager.setAccessToken(newAccessToken);

        // 대기 중인 요청들 처리
        processQueue(null);
        
        // 원래 요청 재시도
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        // 리프레시 실패 시 로그아웃 처리
        processQueue(refreshError as AxiosError);
        console.error('Unauthorized: Token expired or invalid');
        tokenManager.clearAll();
        // 필요시 로그인 페이지로 리다이렉트
        window.location.href = '/';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    
    // 403 Forbidden
    if (error.response?.status === 403) {
      console.error('Forbidden: Access denied');
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;