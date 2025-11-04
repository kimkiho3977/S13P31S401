// src/services/apiClient.ts
import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api', // 실제 백엔드 API 주소로 변경
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터: Web3Auth 로그인 후 백엔드에서 받은 JWT를 모든 요청 헤더에 추가
apiClient.interceptors.request.use(
  (config) => {
    // 실제 앱에서는 로그인 후 localStorage 또는 상태 관리 라이브러리에 JWT 저장
    const token = 'eyJhbGciOiJIUzI1NiJ9.eyJtZW1iZXJJZCI6Miwicm9sZSI6IkFSVElTVCIsImlhdCI6MTc2MjE1NjE2MSwiZXhwIjoxNzY0NzQ4MTYxLCJmaWQiOiI1YzZhN2I4Ny1jZjZhLTQ2OWUtYTdmYS0xOGU1MzBiNGQ3YWIiLCJzaWQiOiJlZjc3MDcxZi0yYTk3LTQxODEtOTk5Ny1lNjBiYjI0ZTgwNGUiLCJmdmVyIjoxfQ.ZKa5zSkkEk4Sgs6QHYQ2LD8vbZjGIn1qStNtajK_2z4'
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default apiClient;