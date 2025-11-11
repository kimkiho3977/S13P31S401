import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Loader2, Upload, X } from 'lucide-react';
import apiClient from '@/api/axios';
import { authAPI } from '@/api/auth';

export default function SetupMyProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 🔹 전달된 state 확인 (nickname, biography)
  const initialNickname = (location.state as any)?.nickname || '';
  const initialBiography = (location.state as any)?.biography || '';

  const [nickname, setNickname] = useState(initialNickname);
  const [biography, setBiography] = useState(initialBiography);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileImageFile, setProfileImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 만약 state가 바뀌면 값 업데이트
    if (initialNickname) setNickname(initialNickname);
    if (initialBiography) setBiography(initialBiography);
  }, [initialNickname, initialBiography]);

  const handleProfileImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('프로필 이미지는 10MB 이하만 업로드 가능합니다.');
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드 가능합니다.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setProfileImage(event.target?.result as string);
      setProfileImageFile(file);
    };
    reader.readAsDataURL(file);
  };

  const removeProfileImage = () => {
    setProfileImage(null);
    setProfileImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/[^\d]/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 7) return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhoneNumber(formatted);
  };

  const isFormValid = () => {
    if (!nickname.trim()) return false;
    if (nickname.length < 2 || nickname.length > 50) return false;
    if (!biography.trim()) return false;
    return true;
  };

  const uploadProfileImage = async (): Promise<string | null> => {
    if (!profileImageFile) return null;

    try {
      const formData = new FormData();
      formData.append('file', profileImageFile);

      console.log('📤 이미지 업로드 중...');

      const response = await apiClient.post('/upload/profile-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('✅ 이미지 업로드 성공:', response.data);
      return response.data.imageUrl;
    } catch (error: any) {
      console.error('❌ 이미지 업로드 실패:', error);
      throw new Error('이미지 업로드에 실패했습니다.');
    }
  };

  const handleSubmit = async () => {
    if (!isFormValid()) {
      setError('필수 항목을 모두 입력해주세요.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // 1. 이미지 업로드 (있는 경우)
      let uploadedImageUrl: string | null = null;
      if (profileImageFile) {
        uploadedImageUrl = await uploadProfileImage();
      }

      // 2. JSON 요청 본문 생성
      const requestBody: any = {
        nickname: nickname.trim(),
        biography: biography.trim(),
      };

      if (phoneNumber) {
        requestBody.phoneNumber = phoneNumber;
      }

      if (uploadedImageUrl) {
        requestBody.profileImageUrl = uploadedImageUrl;
      }

      console.log('📝 프로필 업데이트 요청 (JSON):', requestBody);

      // 3. PATCH 요청 (JSON)
      const response = await apiClient.patch('/members/me', requestBody, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('✅ 프로필 설정 완료:', response.data);

      // 4. 토큰 갱신
      console.log('🔄 Access Token 갱신 중...');
      const refreshResponse = await authAPI.refresh();
      
      // 5. 새 토큰 저장
      localStorage.setItem('accessToken', refreshResponse.accessToken);
      console.log('✅ Access Token 갱신 완료');

      // 6. 로컬스토리지 업데이트
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      userInfo.nickname = response.data.nickname;
      userInfo.biography = response.data.biography;
      userInfo.profileImageUrl = response.data.profileImageUrl || null;
      localStorage.setItem('userInfo', JSON.stringify(userInfo));

      console.log('💾 로컬스토리지 업데이트 완료');

      // 7. 홈으로 이동
      navigate('/');
    } catch (error: any) {
      console.error('❌ 프로필 설정 실패:', error);
      setError(error.response?.data?.message || error.message || '프로필 설정에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-moas-main/5 to-white py-12 font-pretendard">
      <div className="max-w-3xl mx-auto px-8">
        <div className="text-left mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">프로필 설정</h1>
        </div>

        <div className="bg-white rounded-2xl p-8 space-y-8">
          {/* 프로필 이미지 */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              프로필 이미지 <span className="text-gray-400 text-xs">(선택)</span>
            </label>
            {!profileImage ? (
              <div
                onClick={() => alert('오류 발생으로 인해 비활성화되었습니다.')}
                className="w-40 h-40 mx-auto rounded-full border-2 border-dashed border-gray-300 flex flex-col items-center justify-center bg-gray-100 cursor-not-allowed transition-colors"
              >
                <Upload className="w-8 h-8 text-gray-400 mb-2" />
                <span className="text-sm text-gray-500">이미지 업로드 (비활성화됨)</span>
              </div>
            ) : (
              <div className="relative w-40 h-40 mx-auto">
                <img
                  src={profileImage}
                  alt="프로필"
                  className="w-full h-full rounded-full object-cover"
                />
                <button
                  onClick={removeProfileImage}
                  className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleProfileImageUpload}
              className="hidden"
            />
            <p className="text-xs text-gray-500 text-center mt-2">JPG, PNG 형식 (최대 10MB)</p>
          </div>

          {/* 닉네임 */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              닉네임 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="사용할 닉네임을 입력해주세요 (2-50자)"
              maxLength={50}
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-moas-main focus:outline-none transition-colors"
            />
            <p className="text-xs text-gray-500 mt-1">{nickname.length}/50</p>
          </div>

          {/* 자기소개 */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              자기소개 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={biography}
              onChange={(e) => setBiography(e.target.value)}
              placeholder="자신을 소개하는 글을 작성해주세요"
              rows={6}
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-moas-main focus:outline-none transition-colors resize-none"
            />
          </div>

          {/* 전화번호 (선택) */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              전화번호 <span className="text-gray-400 text-xs">(선택)</span>
            </label>
            <input
              type="text"
              value={phoneNumber}
              onChange={handlePhoneNumberChange}
              placeholder="010-1234-5678"
              maxLength={13}
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-moas-main focus:outline-none transition-colors"
            />
          </div>

          {/* 에러 메시지 */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* 완료 버튼 */}
          <div className="flex justify-center pt-4">
            <button
              onClick={handleSubmit}
              disabled={!isFormValid() || isSubmitting}
              className="px-8 py-4 bg-moas-main text-white font-semibold text-lg rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  등록 중...
                </>
              ) : (
                '프로필 설정 완료'
              )}
            </button>
          </div>

          <p className="text-center text-gray-500 text-sm">
            * 표시가 있는 항목은 필수 입력 항목입니다
          </p>
        </div>
      </div>
    </div>
  );
}