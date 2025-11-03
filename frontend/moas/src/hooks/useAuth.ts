// 인증 관련 로직을 재사용 가능한 훅으로 분리
// 로그인, 로그아웃, 사용자 정보 관리
// 컴포넌트에서 인증 로직 재사용

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI } from '@/api/endpoints'
import type { User } from '@/types/user' // type

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const navigate = useNavigate()

  // 초기화: 로그인 상태 확인
  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const token = localStorage.getItem('accessToken')
    
    if (!token) {
      setLoading(false)
      return
    }

    try {
      const userData = await authAPI.getMe()
      setUser(userData)
      setIsAuthenticated(true)
    } catch (error) {
      console.error('Auth check failed:', error)
      localStorage.removeItem('accessToken')
    } finally {
      setLoading(false)
    }
  }

  // 로그인
  const login = async (email: string, password: string) => {
    try {
      const response = await authAPI.login({ email, password })
      
      // 토큰 저장
      localStorage.setItem('accessToken', response.token)
      
      // 사용자 정보 설정
      setUser(response.user)
      setIsAuthenticated(true)
      
      return response
    } catch (error) {
      console.error('Login failed:', error)
      throw error
    }
  }

  // 로그아웃
  const logout = async () => {
    try {
      await authAPI.logout()
    } catch (error) {
      console.error('Logout failed:', error)
    } finally {
      // 로컬 상태 초기화
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      setUser(null)
      setIsAuthenticated(false)
      navigate('/login')
    }
  }

  return {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    checkAuth,
  }
}