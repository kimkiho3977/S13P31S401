//모든 API 요청에 중복 코드 작성 방지
//JWT 토큰을 자동으로 헤더에 추가
//401 에러 시 자동 로그아웃 처리
//API 요청 로깅 및 에러 핸들링 통합

//import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'

// Axios 인스턴스 생성
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 요청 인터셉터 (Request Interceptor)
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // localStorage에서 JWT 토큰 가져오기
    const token = localStorage.getItem('accessToken')
    
    // 토큰이 있으면 헤더에 추가
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // 요청 로깅 (개발 환경에서만)
    if (import.meta.env.DEV) {
      console.log('📤 API Request:', config.method?.toUpperCase(), config.url)
    }
    
    return config
  },
  (error: AxiosError) => {
    console.error('❌ Request Error:', error)
    return Promise.reject(error)
  }
)

// 응답 인터셉터 (Response Interceptor)
api.interceptors.response.use(
  (response) => {
    // 응답 로깅 (개발 환경에서만)
    if (import.meta.env.DEV) {
      console.log('📥 API Response:', response.status, response.config.url)
    }
    return response
  },
  (error: AxiosError) => {
    // 401 Unauthorized - 토큰 만료 또는 인증 실패
    if (error.response?.status === 401) {
      console.error('🔒 Unauthorized - 로그아웃 처리')
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      window.location.href = '/login'
    }
    
    // 403 Forbidden - 권한 없음
    if (error.response?.status === 403) {
      console.error('🚫 Forbidden - 권한이 없습니다')
    }
    
    // 500 Server Error
    if (error.response?.status === 500) {
      console.error('💥 Server Error')
    }
    
    return Promise.reject(error)
  }
)

export default api