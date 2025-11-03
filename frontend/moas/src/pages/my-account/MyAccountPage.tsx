import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Badge, Button } from '@/components/ui';
import ProfileEditModal from './ProfileEditModal';

const MyAccountPage = () => {
  // STATE
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'main' | 'account' | 'reviews'>('main');

  const navigate = useNavigate();

  // FUNCTIONS
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const handleSaveProfile = (data: { profileImageUrl: string; nickname: string; bio: string }) => {
    console.log('Saved profile data:', data);
  };

  // TODO: 구현
  const onClickMyAccount = () => {
    setActiveTab('main');
  };

  const onClickAccountSection = () => {
    // TODO: '내 계좌' 탭 구현
    setActiveTab('account');
  };

  const onClickMyPortfolios = () => {
    navigate('/my-portfolio');
  };

  const onClickMyReviews = () => {
    setActiveTab('reviews');
  };

  const renderMainContent = () => {
    if (activeTab === 'main') {
      return (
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
      );
    }

    if (activeTab === 'account') {
      return (
        <div className="flex-1 flex flex-col space-y-8">
          <h3 className="text-lg font-semibold mb-4">내 계좌</h3>
          <div className="p-6 bg-white rounded-lg shadow-sm">
            <p className="text-gray-500 mb-2">계좌 정보</p>
            <p>은행: 국민은행</p>
            <p>계좌 번호: 123-456-7890</p>
            <p>예금주: 홍길동</p>
          </div>
        </div>
      );
    }

    if (activeTab === 'reviews') {
      return (
        <div className="flex-1 flex flex-col space-y-8">
          <h3 className="text-lg font-semibold mb-4">내 리뷰</h3>
          <div>
            <p className="text-gray-500 mb-2">받은 리뷰</p>
            <div className="space-y-4">
              {/* map over received reviews */}
              <div className="p-4 bg-white rounded-lg shadow-sm">홍길동: Great work!</div>
            </div>
          </div>

          <div>
            <p className="text-gray-500 mb-2">작성한 리뷰</p>
            <div className="space-y-4">
              {/* map over given reviews */}
              <div className="p-4 bg-white rounded-lg shadow-sm">You: Excellent collaboration.</div>
            </div>
          </div>
        </div>
      );
    }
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

        {/* 사이드바 */}
        <div className="flex flex-col w-full text-gray-600 text-sm">
          {/* <p className="text-gray-400 mb-2">마이 페이지</p> */}
          <Button
            variant="ghost"
            size="default"
            className={`justify-start ${activeTab === 'main' && 'font-bold'}`}
            onClick={onClickMyAccount}
          >
            마이 페이지
          </Button>
          <Button
            variant="ghost"
            size="default"
            className={`justify-start ${activeTab === 'account' && 'font-bold'}`}
            onClick={onClickAccountSection}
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
            className={`justify-start ${activeTab === 'reviews' && 'font-bold'}`}
            onClick={onClickMyReviews}
          >
            내 리뷰
          </Button>
        </div>
      </div>

      {/* Main content */}
      {renderMainContent()}
    </div>
  );
};

export default MyAccountPage;
