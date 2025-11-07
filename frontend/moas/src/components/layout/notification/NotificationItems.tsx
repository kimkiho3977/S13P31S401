// src/components/layout/notification/NotificationItems.tsx
import type { Notification, ChatNotification } from './NotificationModal';

interface NotificationItemProps {
  notification: Notification;
  onClick: () => void;
  onReadToggle: (e: React.MouseEvent) => void;
}

interface ChatNotificationItemProps {
  notification: ChatNotification;
  onClick: () => void;
  onReadToggle: (e: React.MouseEvent) => void;
}

// date-fns 없이 시간 포맷팅
function formatTimeAgo(dateString: string) {
  try {
    const now = new Date();
    const past = new Date(dateString);
    const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return '방금 전';
    }

    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
      return `${diffInMinutes}분 전`;
    }

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
      return `${diffInHours}시간 전`;
    }

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) {
      return `${diffInDays}일 전`;
    }

    const diffInWeeks = Math.floor(diffInDays / 7);
    if (diffInWeeks < 4) {
      return `${diffInWeeks}주 전`;
    }

    const diffInMonths = Math.floor(diffInDays / 30);
    if (diffInMonths < 12) {
      return `${diffInMonths}개월 전`;
    }

    const diffInYears = Math.floor(diffInDays / 365);
    return `${diffInYears}년 전`;
  } catch {
    return '방금 전';
  }
}

// 1. 프로젝트 지원서 도착 알림 (리더)
export function ApplicationNotificationItem({
  notification,
  onClick,
  onReadToggle,
}: NotificationItemProps) {
  return (
    <div
      onClick={onClick}
      className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors relative ${
        !notification.isRead ? 'bg-blue-50/30' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* 프로필 이미지 */}
        <img
          src={notification.applicantProfileImage}
          alt={notification.applicantNickname}
          className="w-12 h-12 rounded-full object-cover flex-shrink-0"
        />

        {/* 알림 내용 */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-900">
            <span className="font-semibold">{notification.applicantNickname}</span>님이 프로젝트에
            지원했습니다
          </p>
          <p className="text-xs text-gray-500 mt-1">{formatTimeAgo(notification.createdAt)}</p>
        </div>

        {/* 읽음 여부 표시 */}
        {!notification.isRead && (
          <button
            onClick={onReadToggle}
            className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0 hover:bg-red-600 transition-colors"
            aria-label="읽음 표시"
          />
        )}
        {notification.isRead && (
          <button
            onClick={onReadToggle}
            className="w-2 h-2 bg-gray-300 rounded-full flex-shrink-0 hover:bg-red-500 transition-colors"
            aria-label="안읽음으로 표시"
          />
        )}
      </div>
    </div>
  );
}

// 2. 계약서 제시 알림 (아티스트)
export function ContractOfferNotificationItem({
  notification,
  onClick,
  onReadToggle,
}: NotificationItemProps) {
  return (
    <div
      onClick={onClick}
      className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors relative ${
        !notification.isRead ? 'bg-blue-50/30' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* 프로젝트 썸네일 */}
        <img
          src={notification.projectThumbnail}
          alt={notification.projectName}
          className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
        />

        {/* 알림 내용 */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-900">
            <span className="font-semibold">{notification.projectName}</span> 프로젝트의 계약서가
            도착했습니다
          </p>
          <p className="text-xs text-gray-500 mt-1">{formatTimeAgo(notification.createdAt)}</p>
        </div>

        {/* 읽음 여부 표시 */}
        {!notification.isRead && (
          <button
            onClick={onReadToggle}
            className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0 hover:bg-red-600 transition-colors"
            aria-label="읽음 표시"
          />
        )}
        {notification.isRead && (
          <button
            onClick={onReadToggle}
            className="w-2 h-2 bg-gray-300 rounded-full flex-shrink-0 hover:bg-red-500 transition-colors"
            aria-label="안읽음으로 표시"
          />
        )}
      </div>
    </div>
  );
}

// 3. 계약서 수락 알림 (리더)
export function ContractAcceptNotificationItem({
  notification,
  onClick,
  onReadToggle,
}: NotificationItemProps) {
  return (
    <div
      onClick={onClick}
      className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors relative ${
        !notification.isRead ? 'bg-blue-50/30' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* 지원자 프로필 이미지 */}
        <img
          src={notification.applicantProfileImage}
          alt={notification.applicantNickname}
          className="w-12 h-12 rounded-full object-cover flex-shrink-0"
        />

        {/* 알림 내용 */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-900">
            <span className="font-semibold">{notification.applicantNickname}</span>님이 계약서를
            수락했습니다
          </p>
          <p className="text-xs text-gray-500 mt-1">{formatTimeAgo(notification.createdAt)}</p>
        </div>

        {/* 읽음 여부 표시 */}
        {!notification.isRead && (
          <button
            onClick={onReadToggle}
            className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0 hover:bg-red-600 transition-colors"
            aria-label="읽음 표시"
          />
        )}
        {notification.isRead && (
          <button
            onClick={onReadToggle}
            className="w-2 h-2 bg-gray-300 rounded-full flex-shrink-0 hover:bg-red-500 transition-colors"
            aria-label="안읽음으로 표시"
          />
        )}
      </div>
    </div>
  );
}

// 4. 정산 완료 알림 (아티스트)
export function SettlementNotificationItem({
  notification,
  onClick,
  onReadToggle,
}: NotificationItemProps) {
  return (
    <div
      onClick={onClick}
      className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors relative ${
        !notification.isRead ? 'bg-blue-50/30' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* 프로젝트 썸네일 */}
        <img
          src={notification.projectThumbnail}
          alt={notification.projectName}
          className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
        />

        {/* 알림 내용 */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-900">
            <span className="font-semibold">{notification.projectName}</span> 프로젝트의 정산이
            완료되었습니다
          </p>
          <p className="text-xs text-gray-500 mt-1">{formatTimeAgo(notification.createdAt)}</p>
        </div>

        {/* 읽음 여부 표시 */}
        {!notification.isRead && (
          <button
            onClick={onReadToggle}
            className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0 hover:bg-red-600 transition-colors"
            aria-label="읽음 표시"
          />
        )}
        {notification.isRead && (
          <button
            onClick={onReadToggle}
            className="w-2 h-2 bg-gray-300 rounded-full flex-shrink-0 hover:bg-red-500 transition-colors"
            aria-label="안읽음으로 표시"
          />
        )}
      </div>
    </div>
  );
}

// 채팅 알림 아이템
export function ChatNotificationItem({
  notification,
  onClick,
  onReadToggle,
}: ChatNotificationItemProps) {
  return (
    <div
      onClick={onClick}
      className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors relative ${
        !notification.isRead ? 'bg-blue-50/30' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* 프로필 이미지 */}
        <img
          src={notification.profileImage}
          alt={notification.nickname}
          className="w-12 h-12 rounded-full object-cover flex-shrink-0"
        />

        {/* 알림 내용 */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-900">
            <span className="font-semibold">{notification.nickname}</span>님에게 메시지가
            도착했습니다
          </p>
          <p className="text-xs text-gray-500 mt-1">{formatTimeAgo(notification.createdAt)}</p>
        </div>

        {/* 읽음 여부 표시 */}
        {!notification.isRead && (
          <button
            onClick={onReadToggle}
            className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0 hover:bg-red-600 transition-colors"
            aria-label="읽음 표시"
          />
        )}
        {notification.isRead && (
          <button
            onClick={onReadToggle}
            className="w-2 h-2 bg-gray-300 rounded-full flex-shrink-0 hover:bg-red-500 transition-colors"
            aria-label="안읽음으로 표시"
          />
        )}
      </div>
    </div>
  );
}
