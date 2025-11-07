// src/components/layout/HeaderIcon.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NotiOn from '@/assets/header/noti_on.png';
import NotiOff from '@/assets/header/noti_off.png';
import ChatOn from '@/assets/header/chat_on.png';
import ChatOff from '@/assets/header/chat_off.png';
import Bookmark from '@/assets/header/bookmark.png';
import DefaultProfileImage1 from '@/assets/header/default_profile/default_profile_1.png';
import thumbnail1 from '@/assets/project-post/project-thumbnail-dummy/thumbnail2.png';
import { useAuth } from '@/hooks/useAuth';
import {
  NotificationModal,
  ChatNotificationModal,
  type Notification,
  type ChatNotification,
} from '../../layout/notification/NotificationModal';

// 더미 데이터
const DUMMY_NOTIFICATIONS: Notification[] = [
  {
    id: 1,
    type: 'application',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5분 전
    applicantProfileImage: DefaultProfileImage1,
    applicantNickname: '김아티스트',
    projectId: 1,
  },
  {
    id: 2,
    type: 'contract_offer',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30분 전
    contractId: 101,
    projectName: '2025프로젝트',
    projectThumbnail: thumbnail1,
  },
  {
    id: 3,
    type: 'contract_accept',
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2시간 전
    contractId: 102,
    applicantProfileImage: DefaultProfileImage1,
    applicantNickname: '이일러스트',
  },
  {
    id: 4,
    type: 'settlement',
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1일 전
    contractId: 103,
    projectName: '프로젝트명234',
    projectThumbnail: thumbnail1,
  },
];

const DUMMY_CHAT_NOTIFICATIONS: ChatNotification[] = [
  {
    id: 1,
    type: 'chat',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 2).toISOString(), // 2분 전
    profileImage: DefaultProfileImage1,
    nickname: '박디자이너',
  },
  {
    id: 2,
    type: 'chat',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15분 전
    profileImage: DefaultProfileImage1,
    nickname: '최작가',
  },
  {
    id: 3,
    type: 'chat',
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1시간 전
    profileImage: DefaultProfileImage1,
    nickname: '강아티스트',
  },
];

export function HeaderIcon() {
  const navigate = useNavigate();
  const { getUserInfoFromStorage } = useAuth();
  const userInfo = getUserInfoFromStorage();
  const role = userInfo?.role;

  // 알림 모달 상태
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isChatNotificationOpen, setIsChatNotificationOpen] = useState(false);

  // 알림 데이터 상태
  const [notifications, setNotifications] = useState<Notification[]>(DUMMY_NOTIFICATIONS);
  const [chatNotifications, setChatNotifications] =
    useState<ChatNotification[]>(DUMMY_CHAT_NOTIFICATIONS);

  // 읽지 않은 알림 개수
  const unreadNotificationCount = notifications.filter((n) => !n.isRead).length;
  const unreadChatCount = chatNotifications.filter((n) => !n.isRead).length;

  // 일반 알림 핸들러
  const handleNotificationToggle = () => {
    setIsNotificationOpen(!isNotificationOpen);
    setIsChatNotificationOpen(false); // 다른 모달 닫기
  };

  const handleNotificationClick = (notification: Notification) => {
    console.log('알림 클릭:', notification);

    // 알림 타입에 따라 다른 페이지로 이동
    switch (notification.type) {
      case 'application':
        navigate(`/project/${notification.projectId}/applications`);
        break;
      case 'contract_offer':
        navigate(`/contract/${notification.contractId}`);
        break;
      case 'contract_accept':
        navigate(`/contract/${notification.contractId}`);
        break;
      case 'settlement':
        navigate(`/contract/${notification.contractId}/settlement`);
        break;
    }

    setIsNotificationOpen(false);
  };

  const handleNotificationRead = (id: number) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: !n.isRead } : n)));
  };

  // 채팅 알림 핸들러
  const handleChatToggle = () => {
    setIsChatNotificationOpen(!isChatNotificationOpen);
    setIsNotificationOpen(false); // 다른 모달 닫기
  };

  const handleChatNotificationClick = (notification: ChatNotification) => {
    console.log('채팅 알림 클릭:', notification);
    // 채팅 페이지로 이동
    navigate('/chat');
    setIsChatNotificationOpen(false);
  };

  const handleChatNotificationRead = (id: number) => {
    setChatNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: !n.isRead } : n)),
    );
  };

  // 토글 핸들러
  const handleChatClick = () => {
    // handleChatToggle();
    navigate('/chat');
  };
  const handleBookmarkClick = () => {
    navigate('/my-bookmark');
  };

  return (
    <nav className="flex items-center gap-3 text-sm relative">
      {/* 일반 알림 아이콘 */}
      <div className="relative">
        <button
          onClick={handleNotificationToggle}
          className="flex items-center focus:outline-none relative"
        >
          <img
            src={unreadNotificationCount > 0 ? NotiOn : NotiOff}
            alt="notification icon"
            className="h-6 w-auto transition-opacity duration-200"
          />
          {unreadNotificationCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
            </span>
          )}
        </button>

        <NotificationModal
          isOpen={isNotificationOpen}
          onClose={() => setIsNotificationOpen(false)}
          notifications={notifications}
          onNotificationClick={handleNotificationClick}
          onMarkAsRead={handleNotificationRead}
          type="general"
        />

        {/* 채팅 이모티콘 */}
        {/* <button onClick={handleChatClick} className="flex items-center focus:outline-none">
        <img
          src={isChatOn ? ChatOn : ChatOff}
          alt="chat icon"
          className="h-6 w-auto transition-opacity duration-200" /> */}
      </div>

      {/* 채팅 알림 아이콘 */}
      <div className="relative">
        <button
          onClick={handleChatToggle}
          className="flex items-center focus:outline-none relative"
        >
          <img
            src={unreadChatCount > 0 ? ChatOn : ChatOff}
            alt="chat icon"
            className="h-6 w-auto transition-opacity duration-200"
          />
          {unreadChatCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {unreadChatCount > 9 ? '9+' : unreadChatCount}
            </span>
          )}
        </button>

        <ChatNotificationModal
          isOpen={isChatNotificationOpen}
          onClose={() => setIsChatNotificationOpen(false)}
          notifications={chatNotifications}
          onNotificationClick={handleChatNotificationClick}
          onMarkAsRead={handleChatNotificationRead}
        />
      </div>

      {/* 북마크 아이콘 - 리더가 아닐 때만 표시 */}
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
