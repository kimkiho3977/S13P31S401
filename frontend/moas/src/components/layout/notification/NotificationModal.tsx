// src/components/layout/notification/NotificationModal.tsx
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import {
  ApplicationNotificationItem,
  ContractOfferNotificationItem,
  ContractAcceptNotificationItem,
  SettlementNotificationItem,
  ChatNotificationItem,
} from './NotificationItems';

export type NotificationType =
  | 'application' // 프로젝트 지원서 도착
  | 'contract_offer' // 계약서 제시
  | 'contract_accept' // 계약서 수락
  | 'settlement'; // 정산 완료

export type ChatNotificationType = 'chat';

export interface Notification {
  id: number;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  // 지원서 도착 (리더)
  applicantProfileImage?: string;
  applicantNickname?: string;
  projectId?: number;
  // 계약서 관련 (아티스트/리더)
  contractId?: number;
  projectName?: string;
  projectThumbnail?: string;
}

export interface ChatNotification {
  id: number;
  type: ChatNotificationType;
  isRead: boolean;
  createdAt: string;
  profileImage: string;
  nickname: string;
}

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  onNotificationClick: (notification: Notification) => void;
  onMarkAsRead: (id: number) => void;
  type: 'general' | 'chat';
}

interface ChatNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: ChatNotification[];
  onNotificationClick: (notification: ChatNotification) => void;
  onMarkAsRead: (id: number) => void;
}

export function NotificationModal({
  isOpen,
  onClose,
  notifications,
  onNotificationClick,
  onMarkAsRead,
  type,
}: NotificationModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div
      ref={modalRef}
      className="absolute top-12 right-0 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50 font-pretendard"
    >
      {/* 헤더 */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-900">알림</h3>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 알림 목록 */}
      <div className="max-h-[500px] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p>새로운 알림이 없습니다</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notifications.map((notification) => {
              const handleClick = () => {
                onNotificationClick(notification);
                if (!notification.isRead) {
                  onMarkAsRead(notification.id);
                }
              };

              const handleReadToggle = (e: React.MouseEvent) => {
                e.stopPropagation();
                onMarkAsRead(notification.id);
              };

              switch (notification.type) {
                case 'application':
                  return (
                    <ApplicationNotificationItem
                      key={notification.id}
                      notification={notification}
                      onClick={handleClick}
                      onReadToggle={handleReadToggle}
                    />
                  );
                case 'contract_offer':
                  return (
                    <ContractOfferNotificationItem
                      key={notification.id}
                      notification={notification}
                      onClick={handleClick}
                      onReadToggle={handleReadToggle}
                    />
                  );
                case 'contract_accept':
                  return (
                    <ContractAcceptNotificationItem
                      key={notification.id}
                      notification={notification}
                      onClick={handleClick}
                      onReadToggle={handleReadToggle}
                    />
                  );
                case 'settlement':
                  return (
                    <SettlementNotificationItem
                      key={notification.id}
                      notification={notification}
                      onClick={handleClick}
                      onReadToggle={handleReadToggle}
                    />
                  );
                default:
                  return null;
              }
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function ChatNotificationModal({
  isOpen,
  onClose,
  notifications,
  onNotificationClick,
  onMarkAsRead,
}: ChatNotificationModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div
      ref={modalRef}
      className="absolute top-12 right-0 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50 font-pretendard"
    >
      {/* 헤더 */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-900">채팅 알림</h3>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 알림 목록 */}
      <div className="max-h-[500px] overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p>새로운 채팅 알림이 없습니다</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notifications.map((notification) => {
              const handleClick = () => {
                onNotificationClick(notification);
                if (!notification.isRead) {
                  onMarkAsRead(notification.id);
                }
              };

              const handleReadToggle = (e: React.MouseEvent) => {
                e.stopPropagation();
                onMarkAsRead(notification.id);
              };

              return (
                <ChatNotificationItem
                  key={notification.id}
                  notification={notification}
                  onClick={handleClick}
                  onReadToggle={handleReadToggle}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
