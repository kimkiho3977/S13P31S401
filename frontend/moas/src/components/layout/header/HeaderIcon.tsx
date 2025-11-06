// HeaderIcon.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NotiOn from '@/assets/header/noti_on.png';
import NotiOff from '@/assets/header/noti_off.png';
import ChatOn from '@/assets/header/chat_on.png';
import ChatOff from '@/assets/header/chat_off.png';
import Bookmark from '@/assets/header/bookmark.png';
import { useAuth } from '@/hooks/useAuth';

export function HeaderIcon() {
  const navigate = useNavigate();
  const { getUserInfoFromStorage } = useAuth();
  const userInfo = getUserInfoFromStorage();
  const role = userInfo?.role;

  // 상태 정의: true → On 이미지 / false → Off 이미지
  const [isChatOn, setIsChatOn] = useState(true);
  const [isNotiOn, setIsNotiOn] = useState(true);

  // 토글 핸들러
  const handleChatToggle = () => setIsChatOn((prev) => !prev);
  const handleNotiToggle = () => setIsNotiOn((prev) => !prev);
  const handleBookmarkClick = () => {
    navigate('/my-bookmark');
  };

  return (
    <nav className="flex items-center gap-3 text-sm">
      {/* 알림 이모티콘 */}
      <button onClick={handleNotiToggle} className="flex items-center focus:outline-none">
        <img
          src={isNotiOn ? NotiOn : NotiOff}
          alt="notification icon"
          className="h-6 w-auto transition-opacity duration-200"
        />
      </button>

      {/* 채팅 이모티콘 */}
      <button onClick={handleChatToggle} className="flex items-center focus:outline-none">
        <img
          src={isChatOn ? ChatOn : ChatOff}
          alt="chat icon"
          className="h-6 w-auto transition-opacity duration-200"
        />
      </button>

      {/* 북마크 이모티콘 - 리더가 아닐 때만 표시 */}
      {role !== 'LEADER' && (
        <button onClick={handleBookmarkClick} className="flex items-center focus:outline-none">
          <img
            src={Bookmark}
            alt="bookmark icon"
            className="h-6 w-auto transition-opacity duration-200"
          />
        </button>
      )}
    </nav>
  );
}
