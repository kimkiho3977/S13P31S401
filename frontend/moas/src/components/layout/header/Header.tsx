// src/components/layout/Header.tsx
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import logoImage from '@/assets/header/logo.png';
import logoImageColor from '@/assets/header/logo_color.png';
import { HeaderProfile } from './HeaderProfile';
import { HeaderIcon } from './HeaderIcon';
import { ProfileModal } from './ProfileModal';
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  useWeb3Auth,
  useWeb3AuthConnect,
  useWeb3AuthDisconnect,
  useWeb3AuthUser,
} from '@web3auth/modal/react';
import web3authLogo from '@/assets/web3auth.png';
import { useAuth } from '@/hooks/useAuth';
import { useAccount } from 'wagmi';

export function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isWeb3AuthModalOpen, setIsWeb3AuthModalOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // ✅ Web3Auth 인스턴스 접근
  const { web3Auth } = useWeb3Auth();

  const { connect, isConnected } = useWeb3AuthConnect();
  const { disconnect } = useWeb3AuthDisconnect();
  const { getUserInfo } = useWeb3AuthUser();
  const { address: wagmiAddress, isConnected: isWagmiConnected } = useAccount();

  const {
    handleWeb3AuthLogin,
    handleTempLeaderLogin,
    handleTempArtistLogin,
    handleLogout,
    isAuthenticated,
    getUserInfoFromStorage,
  } = useAuth();

  const [backendLoginAttempted, setBackendLoginAttempted] = useState(false);

  const hideSearchBar = location.pathname === '/project-post';

  // 🎨 노란 박스 커스터마이징 설정
  const floatingBoxConfig = {
    zIndex: 2147483647,
    width: '370px',
    height: '250px',
    padding: '32px',
    xOffset: '8px',
    yOffset: '90px',
  };

  const handleTempLeaderLoginClick = async () => {
    const result = await handleTempLeaderLogin();
    if (result.success) {
      setIsLoggedIn(true);
      console.log('✅ 임시 리더 로그인 완료');
    }
  };

  const handleTempArtistLoginClick = async () => {
    const result = await handleTempArtistLogin();
    if (result.success) {
      setIsLoggedIn(true);
      console.log('✅ 임시 아티스트 로그인 완료');
    }
  };

  const handleSignUp = async () => {
    console.log('🟢 로그인 모달 열기 시도...');
    await connect();
  };

  const handleLogoutClick = async () => {
    setIsLoggedIn(false);
    if (isConnected) {
      await disconnect();
    }
    handleLogout();
    setBackendLoginAttempted(false);
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;
  const userLoggedIn = isLoggedIn || isConnected || isAuthenticated;

  // 사용자 정보 가져오기
  const userInfo = getUserInfoFromStorage();
  const userRole = userInfo?.role;

  // 내 프로젝트 링크 결정
  const myProjectLink = userRole === 'LEADER' ? '/leader-project-list' : '/artist-project-list';

  // ✅ Web3Auth 모달 열림/닫힘 이벤트 감지
  useEffect(() => {
    if (!web3Auth) return;

    const handleModalVisibility = (isVisible: boolean) => {
      if (isVisible) {
        console.log('🪟 Web3Auth 로그인 모달이 열렸습니다.');
        setIsWeb3AuthModalOpen(true);
      } else {
        console.log('❌ Web3Auth 로그인 모달이 닫혔습니다.');
        setIsWeb3AuthModalOpen(false);
      }
    };

    // 이벤트 구독
    web3Auth.on('MODAL_VISIBILITY', handleModalVisibility);

    // 클린업
    return () => {
      web3Auth.off('MODAL_VISIBILITY', handleModalVisibility);
    };
  }, [web3Auth]);

  // ✅ Web3Auth 로그인 후 백엔드 처리
  useEffect(() => {
    const allReady = isConnected && isWagmiConnected && wagmiAddress && !backendLoginAttempted;

    if (allReady) {
      setBackendLoginAttempted(true);

      getUserInfo()
        .then(async (info) => {
          console.log('📱 Web3Auth 사용자 정보:', info);
          console.log('✅ Wagmi 지갑 주소:', wagmiAddress);
          if (info?.idToken && wagmiAddress) {
            const result = await handleWeb3AuthLogin(info.idToken, wagmiAddress);

            if (result.success) {
              console.log('🎉 전체 로그인 프로세스 완료!');
            } else {
              console.error('❌ 백엔드 로그인 실패:', result.error);
              await disconnect();
            }
          } else {
            console.error('❌ idToken 또는 wagmiAddress가 없습니다.');
            await disconnect();
          }
        })
        .catch(async (err) => {
          console.error('❌ 로그인 프로세스 실패:', err);
          await disconnect();
        });
    }
  }, [
    isConnected,
    isWagmiConnected,
    wagmiAddress,
    getUserInfo,
    handleWeb3AuthLogin,
    disconnect,
    backendLoginAttempted,
  ]);

  // 로그인 상태 확인 (페이지 로드 시)
  useEffect(() => {
    if (isAuthenticated) {
      setIsLoggedIn(true);
    }
  }, [isAuthenticated]);

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-md border-b-0 font-pretendard">
        <div className="mx-auto w-[80%]">
          <div className="flex h-20 items-center justify-between">
            <div className="flex items-center gap-6">
              <Link to="/" className="flex items-center">
                <img src={logoImage} alt="Moas Logo" className="h-7 w-auto" />
              </Link>

              {!hideSearchBar && (
                <div className="relative w-72">
                  <Search className="absolute left-3 top-[8px] h-5 w-5 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="찾고있는 프로젝트가 있으신가요?"
                    className="pl-10 placeholder:text-gray-400 font-medium"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-8">
              <nav className="flex gap-6 text-base font-medium">
                <Link
                  to="/project-post"
                  className={`hover:text-main transition-colors ${
                    isActive('/project-post') ? 'text-moas-main' : ''
                  }`}
                >
                  프로젝트 찾기
                </Link>
                {userLoggedIn && (
                  <Link
                    to={myProjectLink}
                    className={`hover:text-main transition-colors ${
                      isActive('/my-project') || isActive(myProjectLink) ? 'text-moas-main' : ''
                    }`}
                  >
                    내 프로젝트
                  </Link>
                )}
                <Link
                  to="/help"
                  className={`hover:text-moas-main transition-colors ${
                    isActive('/help') ? 'text-moas-main' : ''
                  }`}
                >
                  이용안내
                </Link>
              </nav>

              {userLoggedIn ? (
                <div className="flex items-center gap-6">
                  <HeaderIcon />
                  <div className="relative">
                    <div onClick={() => setIsProfileModalOpen(!isProfileModalOpen)}>
                      <HeaderProfile />
                    </div>
                    <ProfileModal
                      isOpen={isProfileModalOpen}
                      onClose={() => setIsProfileModalOpen(false)}
                      onLogout={handleLogoutClick}
                    />
                  </div>
                </div>
              ) : (
                <nav className="flex gap-6 items-center text-base font-medium">
                  <button
                    onClick={handleTempLeaderLoginClick}
                    className="hover:text-primary text-xs text-black"
                  >
                    임시로그인(<span className="text-moas-leader">Leader</span>)
                  </button>

                  <button
                    onClick={handleTempArtistLoginClick}
                    className="hover:text-primary text-xs text-black"
                  >
                    임시로그인(<span className="text-moas-artist">Artist</span>)
                  </button>
                  <button
                    onClick={handleSignUp}
                    className="bg-moas-main pl-2 pr-2 py-3 flex items-center justify-center gap-1 rounded-md hover:opacity-90 transition-opacity"
                  >
                    <img src={web3authLogo} alt="Web3Auth Logo" className="h-3 w-auto" />
                  </button>
                </nav>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Web3Auth 모달 상태 표시 */}
      {isWeb3AuthModalOpen && (
        <div
          className="fixed inset-0 flex items-center justify-center pointer-events-none"
          style={{
            zIndex: floatingBoxConfig.zIndex,
            transform: `translate(${floatingBoxConfig.xOffset}, ${floatingBoxConfig.yOffset})`,
          }}
        >
          <div
            className="bg-white rounded-lg pointer-events-auto animate-slide-up flex flex-col items-center justify-center gap-4"
            style={{
              animation: 'slideUp 0.6s ease-in-out',
              width: floatingBoxConfig.width,
              height: floatingBoxConfig.height,
              padding: floatingBoxConfig.padding,
            }}
          >
            <img src={logoImageColor} alt="Moas Logo" className="h-10 w-auto" />
            <p className="text-lg font-semibold text-gray-800 font-pretendard">
              Authenticate with Web3Auth
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from {
            transform: translateY(100vh);
            opacity: 1;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
}
