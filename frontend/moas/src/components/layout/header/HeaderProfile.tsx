// HeaderProfile.tsx
import DefaultProfileImage1 from '@/assets/header/default_profile/default_profile_1.png';

export function HeaderProfile() {
  return (
    <nav className="flex items-center gap-3 text-sm font-pretendard">
      {/* 프로필 이미지 */}
      <a className="flex items-center">
        <img src={DefaultProfileImage1} alt="Default Profile Image 1" className="h-10 w-auto" />
      </a>

      {/* 오른쪽 텍스트 영역 */}
      <div className="flex flex-col justify-between h-10 py-0.5">
        <a className="bg-moas-artist text-white text-[11px] px-[3px] py-[0.4px] rounded-md transition-opacity self-start font-medium">
          아티스트
        </a>
        <a>
          <span className="text-[17px] font-semibold">모아스</span>
          <span className="text-[13px] ml-[1px] font-medium">&nbsp;</span>
        </a>
      </div>
    </nav>
  );
}
