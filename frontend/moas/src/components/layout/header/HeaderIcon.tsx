// HeaderIcon.tsx
import NotiOn from '@/assets/header/noti_on.png';
//import NotiOff from '@/assets/header/noti_off.png';
import ChatOn from '@/assets/header/chat_on.png';
//import ChatOff from '@/assets/header/chat_off.png';

export function HeaderIcon() {
  return (
    <nav className="flex items-center gap-3 text-sm">
      {/* 채팅이모티콘 */}
      <a className="flex items-center">
        <img src={ChatOn} alt="" className="h-6 w-auto" />
      </a>

      {/* 기본알림이모티콘 */}
      <a className="flex items-center">
        <img src={NotiOn} alt="" className="h-6 w-auto" />
      </a>
    </nav>
  );
}
