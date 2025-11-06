import { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';

import { Badge, Button } from '@/components/ui';

import { ProfileEditModal } from './components';

const MyAccountPage = () => {
  // STATE
  const [isModalOpen, setIsModalOpen] = useState(false);

  // TODO: localStorage에 있는 user role로 변경 필요
  const userRole = 'artist'; // 'artist' | 'leader'
  const isArtist = userRole === 'artist';

  // FUNCTIONS
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const handleSaveProfile = (data: { profileImageUrl: string; nickname: string; bio: string }) => {
    console.log('Saved profile data:', data);
  };

  return (
    <div className="flex gap-8 min-h-screen font-pretendard">
      {/* Sidebar */}
      <div className="flex flex-col items-center w-50 space-y-6">
        {/* Profile */}
        <div className="flex flex-col items-center space-y-4">
          <div className="relative">
            <img src="https://picsum.photos/200" alt="profile" className="rounded-full w-24 h-24" />
            <Badge
              className="absolute top-0 right-0 translate-x-1/3 translate-y-1/3"
              variant="outline"
            >
              {isArtist ? '아티스트' : '프로젝트 리더'}
            </Badge>
          </div>
          <h2 className="text-xl font-semibold text-center">홍길동</h2>
          <Button variant="outline" size="sm" onClick={openModal}>
            프로필 수정
          </Button>
        </div>

        {isModalOpen && (
          <ProfileEditModal
            isOpen={isModalOpen}
            onClose={closeModal}
            onSave={handleSaveProfile}
            initialData={{
              profileImageUrl: 'https://picsum.photos/200',
              nickname: '홍길동',
              bio: '안녕하세요!',
            }}
          />
        )}

        {/* Tabs */}
        <div className="flex flex-col w-full text-gray-600 text-sm">
          <NavLink
            to="/my-account"
            end
            className={({ isActive }) =>
              `justify-start text-left px-2 py-2 rounded ${isActive ? 'font-bold text-black' : 'text-gray-600'}`
            }
          >
            마이 페이지
          </NavLink>
          <NavLink
            to="/my-account/account"
            className={({ isActive }) =>
              `justify-start text-left px-2 py-2 rounded ${isActive ? 'font-bold text-black' : 'text-gray-600'}`
            }
          >
            내 계좌
          </NavLink>
          <NavLink
            to="/my-portfolio"
            className={({ isActive }) =>
              `justify-start text-left px-2 py-2 rounded ${isActive ? 'font-bold text-black' : 'text-gray-600'}`
            }
          >
            내 포트폴리오
          </NavLink>
          <NavLink
            to="/my-account/reviews"
            className={({ isActive }) =>
              `justify-start text-left px-2 py-2 rounded ${isActive ? 'font-bold text-black' : 'text-gray-600'}`
            }
          >
            내 리뷰
          </NavLink>
        </div>
      </div>

      <Outlet />
    </div>
  );
};

export default MyAccountPage;
