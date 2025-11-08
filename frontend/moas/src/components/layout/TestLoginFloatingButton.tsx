// src/components/layout/TestLoginFloatingButton.tsx
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useWeb3AuthConnect } from '@web3auth/modal/react';
import tempLoginButtonImage from '@/assets/test_login_button.png';
import tempLeader1ButtonImage from '@/assets/temp_leader1_button.png';
import tempLeader2ButtonImage from '@/assets/temp_leader2_button.png';
import tempArtist1ButtonImage from '@/assets/temp_artist1_button.png';
import tempArtist2ButtonImage from '@/assets/temp_artist2_button.png';

export function TestLoginFloatingButton() {
  const [isExpanded, setIsExpanded] = useState(false);
  const { isAuthenticated, handleTempLeaderLogin, handleTempArtistLogin } = useAuth();
  const { isConnected } = useWeb3AuthConnect();

  // ✅ Header와 동일한 로그인 판단 로직
  const userLoggedIn = isAuthenticated || isConnected;

  // 로그인 상태면 렌더링하지 않음
  if (userLoggedIn) {
    return null;
  }

  const handleMainButtonClick = () => {
    setIsExpanded(!isExpanded);
  };

  const handleLeader1Click = async () => {
    const result = await handleTempLeaderLogin();
    if (result.success) {
      console.log('✅ Leader 1 로그인 완료');
      setIsExpanded(false);
    }
  };

  const handleArtist1Click = async () => {
    const result = await handleTempArtistLogin();
    if (result.success) {
      console.log('✅ Artist 1 로그인 완료');
      setIsExpanded(false);
    }
  };

  return (
    <>
      {/* 메인 플로팅 버튼 */}
      <button
        onClick={handleMainButtonClick}
        className={`fixed bottom-4 right-4 z-50 transition-all duration-300 ${
          isExpanded ? 'opacity-0 scale-0' : 'opacity-100 scale-100'
        }`}
      >
        <img
          src={tempLoginButtonImage}
          alt="임시 로그인"
          className="h-21 hover:scale-110 transition-transform"
        />
      </button>

      {/* 확장된 4개의 버튼 */}
      {isExpanded && (
        <div className="fixed bottom-1 right-1 z-50">
          <div className="relative w-70 h-40">
            {/* Leader 1 - 왼쪽 위 */}
            <button
              onClick={handleLeader1Click}
              className="absolute animate-expand-tl"
              style={{
                top: '0',
                left: '0',
                animationDelay: '0ms',
              }}
            >
              <img
                src={tempLeader1ButtonImage}
                alt="Leader 1"
                className="h-24 hover:scale-110 transition-transform"
              />
            </button>

            {/* Leader 2 - 왼쪽 아래 */}
            <button
              onClick={handleLeader1Click}
              className="absolute animate-expand-bl"
              style={{
                bottom: '0',
                left: '0',
                animationDelay: '50ms',
              }}
            >
              <img
                src={tempLeader2ButtonImage}
                alt="Leader 2"
                className="h-24 hover:scale-110 transition-transform"
              />
            </button>

            {/* Artist 1 - 오른쪽 위 */}
            <button
              onClick={handleArtist1Click}
              className="absolute animate-expand-tr"
              style={{
                top: '0',
                right: '0',
                animationDelay: '100ms',
              }}
            >
              <img
                src={tempArtist1ButtonImage}
                alt="Artist 1"
                className="h-24 hover:scale-110 transition-transform"
              />
            </button>

            {/* Artist 2 - 오른쪽 아래 */}
            <button
              onClick={handleArtist1Click}
              className="absolute animate-expand-br"
              style={{
                bottom: '0',
                right: '0',
                animationDelay: '150ms',
              }}
            >
              <img
                src={tempArtist2ButtonImage}
                alt="Artist 2"
                className="h-24 hover:scale-110 transition-transform"
              />
            </button>

            {/* 닫기 버튼 (가운데) */}
            <button
              onClick={() => setIsExpanded(false)}
              className="absolute top-48/100 left-43/100 transform -translate-x-1/2 -translate-y-1/2 bg-gray-800 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-gray-700 transition-colors"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes expand-tl {
          from {
            transform: translate(48px, 48px) scale(0);
            opacity: 0;
          }
          to {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
        }

        @keyframes expand-bl {
          from {
            transform: translate(48px, -48px) scale(0);
            opacity: 0;
          }
          to {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
        }

        @keyframes expand-tr {
          from {
            transform: translate(-48px, 48px) scale(0);
            opacity: 0;
          }
          to {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
        }

        @keyframes expand-br {
          from {
            transform: translate(-48px, -48px) scale(0);
            opacity: 0;
          }
          to {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
        }

        .animate-expand-tl {
          animation: expand-tl 0.3s ease-out forwards;
        }

        .animate-expand-bl {
          animation: expand-bl 0.3s ease-out forwards;
        }

        .animate-expand-tr {
          animation: expand-tr 0.3s ease-out forwards;
        }

        .animate-expand-br {
          animation: expand-br 0.3s ease-out forwards;
        }
      `}</style>
    </>
  );
}
