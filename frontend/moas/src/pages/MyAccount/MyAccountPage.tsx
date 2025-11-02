import { useState } from 'react';

import { Badge, Button } from '@/components/ui';
import ProfileEditModal from './ProfileEditModal';

const MyAccountPage = () => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const toggleModalVisibility = () => setIsModalOpen(!isModalOpen);

  const onClickProfileEdit = () => setIsModalOpen(true);

  const handleSaveProfile = (data: { profileImageUrl: string; nickname: string; bio: string }) => {
    console.log('Saved profile data:', data);
  };

  // TODO: 구현
  const onClickMyAccount = () => {
    console.log('onClickMyAccount');
  };

  const onClickMyPortfolios = () => {
    console.log('onClickMyPortfolios');
  };

  const onClickMyReviews = () => {
    console.log('onClickMyReviews');
  };

  return (
    <div className="flex gap-8 min-h-screen font-sans">
      {/* Left tab */}
      <div className="flex flex-col items-center w-60 space-y-6">
        {/* Profile */}
        <div className="flex flex-col items-center space-y-4">
          <div className="relative">
            <img
              src="https://picsum.photos/200"
              alt="profile image"
              className="rounded-full w-24 h-24"
            />
            <Badge
              className="absolute top-0 right-0 translate-x-1/3 translate-y-1/3"
              variant="outline"
            >
              아티스트
            </Badge>
          </div>
          <h2 className="text-xl font-semibold text-center">홍길동</h2>
          <p className="text-sm text-gray-500 text-center">
            Lorem ipsum, dolor sit amet consectetur adipisicing elit. Esse tempora corrupti debitis
            cupiditate accusantium quas dolorum placeat velit in. Mollitia rem sapiente inventore
            quos omnis vitae provident fugit, iste sit.
          </p>
          <Button variant="outline" size="sm" onClick={toggleModalVisibility}>
            프로필 수정
          </Button>
        </div>

        {isModalOpen && (
          <ProfileEditModal
            isOpen={isModalOpen}
            onClose={toggleModalVisibility}
            onSave={handleSaveProfile}
            initialData={{
              profileImageUrl: 'https://picsum.photos/200',
              nickname: '홍길동',
              bio: '안녕하세요!',
            }}
          />
        )}

        {/* 사이드바 */}
        <div className="flex flex-col w-full text-gray-600  text-sm">
          <p className="text-gray-400 mb-2">마이 페이지</p>
          <Button
            variant="ghost"
            size="default"
            className="justify-start"
            onClick={onClickMyAccount}
          >
            내 계좌
          </Button>
          <Button
            variant="ghost"
            size="default"
            className="justify-start"
            onClick={onClickMyPortfolios}
          >
            내 포트폴리오
          </Button>
          <Button
            variant="ghost"
            size="default"
            className="justify-start"
            onClick={onClickMyReviews}
          >
            내 리뷰
          </Button>
          {/* <Button variant="default" size="default" className="justify-start">
            내 계좌
          </Button>
          <Button variant="destructive" size="default" className="justify-start">
            내 포트폴리오
          </Button>
          <Button variant="ghost" size="default" className="justify-start">
            내 리뷰
          </Button>
          <Button variant="link" size="default" className="justify-start">
            내 리뷰
          </Button>
          <Button variant="secondary" size="default" className="justify-start">
            내 리뷰
          </Button> */}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col space-y-8">
        {/* 프로젝트 요약 */}
        <div>
          <h3 className="text-lg font-semibold mb-4">프로젝트</h3>
          <div className="flex gap-4">
            {['지원', '진행 중', '완료'].map((title) => (
              <div
                key={title}
                className="flex flex-col items-start w-40 p-6 bg-[var(--color-moas-white)] rounded-2xl space-y-6 shadow-sm"
              >
                <p className="text-sm text-gray-500">{title}</p>
                <p className="text-xl font-bold">34</p>
              </div>
            ))}
          </div>
        </div>

        {/* 진행 중인 프로젝트 */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">진행 중인 프로젝트</h3>
            <Button variant="link" size="sm" className="text-gray-500">
              모두 보기 &gt;
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="h-40 bg-[var(--color-moas-white)] rounded-2xl"></div>
            <div className="h-40 bg-[var(--color-moas-white)] rounded-2xl"></div>
            <div className="h-40 bg-[var(--color-moas-white)] rounded-2xl"></div>
          </div>
        </div>

        {/* 관심있는 프로젝트 */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">관심있는 프로젝트</h3>
            <Button variant="link" size="sm" className="text-gray-500">
              모두 보기 &gt;
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="h-40 bg-[var(--color-moas-white)] rounded-2xl"></div>
            <div className="h-40 bg-[var(--color-moas-white)] rounded-2xl"></div>
            <div className="h-40 bg-[var(--color-moas-white)] rounded-2xl"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyAccountPage;
