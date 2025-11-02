import { MessageCircle } from 'lucide-react';
import defaultProfile from '../../../assets/header/default_profile/default_profile_1.png';

interface Leader {
  profileImg: string;
  name: string;
  projectCount: number;
  rating: number;
}

interface ProjectLeaderInfoProps {
  leader: Leader;
  onChat: () => void;
}

export function ProjectLeaderInfo({ leader, onChat }: ProjectLeaderInfoProps) {
  const profileSrc = leader.profileImg || defaultProfile;

  return (
    <div className="border border-moas-gray-3 rounded-lg p-6 space-y-4">
      <div className="flex items-center gap-4">
        {/* 프로필 이미지 */}
        <img src={profileSrc} alt={leader.name} className="w-16 h-16 rounded-full object-cover" />

        {/* 이름 + 배지 + 리뷰/평점 */}
        <div className="flex-1 flex flex-col justify-center h-16">
          {/* 이름 + 리더 배지 */}
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs px-2 py-0.5 rounded bg-moas-leader text-white font-medium">
              리더
            </span>
            <h4 className="text-lg font-semibold text-moas-text">{leader.name}</h4>
          </div>

          {/* 리뷰 & 평점 */}
          <div className="flex items-center gap-4 text-sm text-moas-gray-6">
            <div className="flex items-center gap-1">
              <span>리뷰 {leader.projectCount}개</span>
            </div>
            <div className="flex items-center gap-1">
              <span>평점 {leader.rating.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 채팅 문의하기 버튼 */}
      <button
        onClick={onChat}
        className="w-full bg-moas-main text-white font-semibold py-3 rounded-lg hover:bg-moas-main/90 transition-colors flex items-center justify-center gap-2"
      >
        <MessageCircle className="h-5 w-5" />
        채팅 문의하기
      </button>
    </div>
  );
}
