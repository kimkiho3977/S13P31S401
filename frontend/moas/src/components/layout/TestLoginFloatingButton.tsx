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
  const { isAuthenticated, handleWeb3AuthLogin } = useAuth();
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

  // 임시 로그인 계정 정보 (idToken과 walletAddress를 여기에 입력)
  const tempAccounts = {
    //ch leader 1
    leader1: {
      idToken:
        'eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IlRZT2dnXy01RU9FYmxhWS1WVlJZcVZhREFncHRuZktWNDUzNU1aUEMwdzAifQ.eyJpYXQiOjE3NjI1MjIyNDQsImF1ZCI6IkJOampWSUFaN3kwQk1RNFI3OHlVRkVneWxZSzh6RERhc1JSU1hPbHpWdkl6N0hVWjZmTFIyVHY0aE1xU1NWdTUxT0N4SmF4U0x4aE4xaTBNUkgtRFhiVSIsIm5vbmNlIjoiMDM2YjM5ZThjNmMwZDIxYTY4YzI5N2Y0YzlkZjkyMzE5OTFkOTMyNTdjZWZkNWMzNTMxYjQ3ODM0ZWExMmE1OGNkIiwiaXNzIjoiaHR0cHM6Ly9hcGktYXV0aC53ZWIzYXV0aC5pbyIsIndhbGxldHMiOlt7InB1YmxpY19rZXkiOiJmNDc4ZDEwZTgxNzQ3ZWUyZThlNTYwYzc4MzUyYjAyYzVhNDFhODU5Y2UzZWE0NThlMDUwMmZjMzRiM2E3ZTA1IiwidHlwZSI6IndlYjNhdXRoX2FwcF9rZXkiLCJjdXJ2ZSI6ImVkMjU1MTkifSx7InB1YmxpY19rZXkiOiJjNWIyMjkwNWYwYzBmOWJhNjY2NTcyY2ExNGI1ZGRjMzQxNmQ0YTlkNjhjMzE1Y2RkNDNmNzc5OGRjNDBjNGFlIiwidHlwZSI6IndlYjNhdXRoX3RocmVzaG9sZF9rZXkiLCJjdXJ2ZSI6ImVkMjU1MTkifSx7InB1YmxpY19rZXkiOiIwMjBhZmUyMzM1OTQwNDVlMTVhODJjYTNmZmI1YTVlNzRmMTZiNGIzYjQ2MGIxMWIwNzJjMzhkYjYwZWUzYTk4ZTIiLCJ0eXBlIjoid2ViM2F1dGhfYXBwX2tleSIsImN1cnZlIjoic2VjcDI1NmsxIn0seyJwdWJsaWNfa2V5IjoiMDIxMGI4NTIyYmVlOWZkZDgyODZlMmUyM2EwOWUyOWI1ZDcwMjIzOTQ0NjcxMzQ2ZDM4N2JmNjc4OGZlMTY2ZjYzIiwidHlwZSI6IndlYjNhdXRoX3RocmVzaG9sZF9rZXkiLCJjdXJ2ZSI6InNlY3AyNTZrMSJ9XSwiZW1haWwiOiJsY2g4MDQ5OUBnbWFpbC5jb20iLCJuYW1lIjoi7LC97ZiEMSIsInByb2ZpbGVJbWFnZSI6Imh0dHBzOi8vbGgzLmdvb2dsZXVzZXJjb250ZW50LmNvbS9hL0FDZzhvY0k5dkN2NGZ6cHphd3M4UV9yUEMtM3hBaFMyQi16RHdlT25tUlA1Zm1objF5amlQZz1zOTYtYyIsInZlcmlmaWVyIjoid2ViM2F1dGgiLCJhdXRoQ29ubmVjdGlvbklkIjoid2ViM2F1dGgiLCJ2ZXJpZmllcklkIjoibGNoODA0OTlAZ21haWwuY29tIiwidXNlcklkIjoibGNoODA0OTlAZ21haWwuY29tIiwiYWdncmVnYXRlVmVyaWZpZXIiOiJ3ZWIzYXV0aC1nb29nbGUtc2FwcGhpcmUtZGV2bmV0IiwiZ3JvdXBlZEF1dGhDb25uZWN0aW9uSWQiOiJ3ZWIzYXV0aC1nb29nbGUtc2FwcGhpcmUtZGV2bmV0IiwiZXhwIjoxNzYyNjA4NjQ0fQ.NH5mIJJy1M-OBNK6Kot8DARb1_3zVmhcaV5ctn3RdqnZjEh3E68TQkSYCjPhyLgITguI6xorpTAQu8I5cXAL1g',
      walletAddress: '0x18e150F5e1d056d9874d57B8420B729787eC7212',
    },
    //sj leader1
    leader2: {
      idToken:
        'eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IlRZT2dnXy01RU9FYmxhWS1WVlJZcVZhREFncHRuZktWNDUzNU1aUEMwdzAifQ.eyJpYXQiOjE3NjI1MDU1MTQsImF1ZCI6IkJOampWSUFaN3kwQk1RNFI3OHlVRkVneWxZSzh6RERhc1JSU1hPbHpWdkl6N0hVWjZmTFIyVHY0aE1xU1NWdTUxT0N4SmF4U0x4aE4xaTBNUkgtRFhiVSIsIm5vbmNlIjoiMDI2ZDVmNmRlNTZjODIzZjk0MWViYjUxM2E5MjY0OTI2NDIxZTRkZjg2MmQ2NWYzOWNmMWQyNDNiNjZlYzQwMTgzIiwiaXNzIjoiaHR0cHM6Ly9hcGktYXV0aC53ZWIzYXV0aC5pbyIsIndhbGxldHMiOlt7InB1YmxpY19rZXkiOiIxNzAwZmE3MDExODQ4Y2Q1ZGE2MmUwNzg2NmU1NmM2NDAwZTU3NDkyMGFkNjkwZjNkNDcwNTQ0NTU2MDMxOTNhIiwidHlwZSI6IndlYjNhdXRoX2FwcF9rZXkiLCJjdXJ2ZSI6ImVkMjU1MTkifSx7InB1YmxpY19rZXkiOiJhOTE1OWM3MzMxMzM3MzEyOWFiYzJmY2EwYjJkNDBiMzUyZWM1Y2Q3YjNlOTIxNmM1ZTkxY2NhZjFmNGFkMjAyIiwidHlwZSI6IndlYjNhdXRoX3RocmVzaG9sZF9rZXkiLCJjdXJ2ZSI6ImVkMjU1MTkifSx7InB1YmxpY19rZXkiOiIwM2U0ZjlkYjJmN2JlN2MxNDYwNTA2ZjgyMzgyOWMxMGU5MDU5Y2M4OTc1YmVmZmNjYjNlMzBjMzliZjM1NzdhMjAiLCJ0eXBlIjoid2ViM2F1dGhfYXBwX2tleSIsImN1cnZlIjoic2VjcDI1NmsxIn0seyJwdWJsaWNfa2V5IjoiMDJiN2Y1MTNiZTc4ZWNlMDAwODcyZWQzYTQ0MDBmYWZhYmMyZjYyYmI0YTQxNTlhODAxOTE0ZjU5MGJhMDA2YWFhIiwidHlwZSI6IndlYjNhdXRoX3RocmVzaG9sZF9rZXkiLCJjdXJ2ZSI6InNlY3AyNTZrMSJ9XSwiZW1haWwiOiJzdWpqaW4yOUBnbWFpbC5jb20iLCJuYW1lIjoi6rmA7IiY7KeEW-q1rOuvuF8y67CYX0QyMDNd7YyA7JuQIiwicHJvZmlsZUltYWdlIjoiaHR0cHM6Ly9saDMuZ29vZ2xldXNlcmNvbnRlbnQuY29tL2EvQUNnOG9jSmtKanNLTG1VMDMyMUdFU2NoYm9IbnAzQUdLVzdCYnk2WnU4OW5qdmU2S3VvOUd3PXM5Ni1jIiwidmVyaWZpZXIiOiJ3ZWIzYXV0aCIsImF1dGhDb25uZWN0aW9uSWQiOiJ3ZWIzYXV0aCIsInZlcmlmaWVySWQiOiJzdWpqaW4yOUBnbWFpbC5jb20iLCJ1c2VySWQiOiJzdWpqaW4yOUBnbWFpbC5jb20iLCJhZ2dyZWdhdGVWZXJpZmllciI6IndlYjNhdXRoLWdvb2dsZS1zYXBwaGlyZS1kZXZuZXQiLCJncm91cGVkQXV0aENvbm5lY3Rpb25JZCI6IndlYjNhdXRoLWdvb2dsZS1zYXBwaGlyZS1kZXZuZXQiLCJleHAiOjE3NjI1OTE5MTR9.STZ6Igwct_RKT0DKnXEfhLRdOyIA0V5JL0t8vaUDtQyV7HhsaHgFw7cNRCMgGUF9CDflMmGZm6UpTKGyrpsn2Q',
      walletAddress: '0xFC8eaEC1a0E0ef3C5f7BEaCB1Ae2Ea2B7dBBfCe7',
    },
    //ch artist 1
    artist1: {
      idToken:
        'eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IlRZT2dnXy01RU9FYmxhWS1WVlJZcVZhREFncHRuZktWNDUzNU1aUEMwdzAifQ.eyJpYXQiOjE3NjI1MjIxMTYsImF1ZCI6IkJOampWSUFaN3kwQk1RNFI3OHlVRkVneWxZSzh6RERhc1JSU1hPbHpWdkl6N0hVWjZmTFIyVHY0aE1xU1NWdTUxT0N4SmF4U0x4aE4xaTBNUkgtRFhiVSIsIm5vbmNlIjoiMDNhNjc2ZjQxMjg3MWUzNWNjZWIzMjkzM2Y0NTdhOGE4MTI4ZjRlMjNiNTI2ZGYwODExN2M3YTdhMDQ1MTQxNGExIiwiaXNzIjoiaHR0cHM6Ly9hcGktYXV0aC53ZWIzYXV0aC5pbyIsIndhbGxldHMiOlt7InB1YmxpY19rZXkiOiIzMWQ3ZmNhOGU0MTc3OTNjMGVjNWRkZmZjZTMyZGI3YWQ1NGMwOTMxNGFjMmQyMDM3M2NiNjA4MmI1ZWU0ZTA0IiwidHlwZSI6IndlYjNhdXRoX2FwcF9rZXkiLCJjdXJ2ZSI6ImVkMjU1MTkifSx7InB1YmxpY19rZXkiOiI0OGY2MzI4NmY2YzY4ODRlMWU2MDkyZWY1ODcwNWRlYTNjMjAzYmFlOTNhM2ZlZTk5ZGM5MGJhMTc0YzQ0Y2FkIiwidHlwZSI6IndlYjNhdXRoX3RocmVzaG9sZF9rZXkiLCJjdXJ2ZSI6ImVkMjU1MTkifSx7InB1YmxpY19rZXkiOiIwMmQ0ZGUwMTFhNzc3ZGFmM2YyY2RhNDQ3OGFiODJlYjg0Y2JlYTQxZWQyYzJlNTZhZDgwYWE1ZGQyYTFkNDBjNTQiLCJ0eXBlIjoid2ViM2F1dGhfYXBwX2tleSIsImN1cnZlIjoic2VjcDI1NmsxIn0seyJwdWJsaWNfa2V5IjoiMDJjZWM0NDY3MjQzZDBkYjFkNGIzODQzY2Q3NTZhOTUzYzFjNDFjMDBkM2Q3YTllMzI3NTIxNmZmMTU0ZWQzODI4IiwidHlwZSI6IndlYjNhdXRoX3RocmVzaG9sZF9rZXkiLCJjdXJ2ZSI6InNlY3AyNTZrMSJ9XSwiZW1haWwiOiJsaW1jaDM3OTlAZ21haWwuY29tIiwibmFtZSI6IuyehOywve2YhCIsInByb2ZpbGVJbWFnZSI6Imh0dHBzOi8vbGgzLmdvb2dsZXVzZXJjb250ZW50LmNvbS9hL0FDZzhvY0p4T2g4Zm5CUGhTeE5GRFpqX21nMkEzZW84bEh5MjdnRTRxd2F6RjBrblE5ck1KQT1zOTYtYyIsInZlcmlmaWVyIjoid2ViM2F1dGgiLCJhdXRoQ29ubmVjdGlvbklkIjoid2ViM2F1dGgiLCJ2ZXJpZmllcklkIjoibGltY2gzNzk5QGdtYWlsLmNvbSIsInVzZXJJZCI6ImxpbWNoMzc5OUBnbWFpbC5jb20iLCJhZ2dyZWdhdGVWZXJpZmllciI6IndlYjNhdXRoLWdvb2dsZS1zYXBwaGlyZS1kZXZuZXQiLCJncm91cGVkQXV0aENvbm5lY3Rpb25JZCI6IndlYjNhdXRoLWdvb2dsZS1zYXBwaGlyZS1kZXZuZXQiLCJleHAiOjE3NjI2MDg1MTZ9.BqEI5jFB-k-ZhvdgiFGvgByER-sqrZDUb0RT-fiATwv2kN1vnES4ogBERjX-q-S3hbiSZpks_TvLLgeziNp-eA',
      walletAddress: '0x3Fc59dCDCDa640bb50DEcaB32f8dC76d194C8533',
    },
    //sj artist2
    artist2: {
      idToken:
        'eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IlRZT2dnXy01RU9FYmxhWS1WVlJZcVZhREFncHRuZktWNDUzNU1aUEMwdzAifQ.eyJpYXQiOjE3NjI1MDYwMzMsImF1ZCI6IkJOampWSUFaN3kwQk1RNFI3OHlVRkVneWxZSzh6RERhc1JSU1hPbHpWdkl6N0hVWjZmTFIyVHY0aE1xU1NWdTUxT0N4SmF4U0x4aE4xaTBNUkgtRFhiVSIsIm5vbmNlIjoiMDMxOWEwNTE4NzVhYjcwOGQwMDg2NDgwYWZhZDA2M2ZhMmEwZGQ3OTk2ODdmMWM2ZjFiNDBmNDBmMGZjZWI2YjhlIiwiaXNzIjoiaHR0cHM6Ly9hcGktYXV0aC53ZWIzYXV0aC5pbyIsIndhbGxldHMiOlt7InB1YmxpY19rZXkiOiJjNGNkNTIwMjg3MTNkODZjZGU0NTYyMTAyYzU3YjEzN2U0MGVlMzYwMWU1MjJhMGQyN2Y3YzRhZWU4MjczOGYxIiwidHlwZSI6IndlYjNhdXRoX2FwcF9rZXkiLCJjdXJ2ZSI6ImVkMjU1MTkifSx7InB1YmxpY19rZXkiOiJmZWQxZWUxMTY4MjdmNzMyNWQwNjkwMTcwNzE5MWI0NGViMjk3YjlhMzFkYWRmNDYwMDdmMWNkOGFhYzkyYWQ0IiwidHlwZSI6IndlYjNhdXRoX3RocmVzaG9sZF9rZXkiLCJjdXJ2ZSI6ImVkMjU1MTkifSx7InB1YmxpY19rZXkiOiIwM2M1ZDMzNzE2NDRlMzk5MTI0ZDI1MGI1MmIxNDRkMDE3MDM4ZjUwOGE0ZTQ4YmI1NDA5ZDk2YjNhYmQ5ZDBkZTMiLCJ0eXBlIjoid2ViM2F1dGhfYXBwX2tleSIsImN1cnZlIjoic2VjcDI1NmsxIn0seyJwdWJsaWNfa2V5IjoiMDJhZjc5YzVmNTk5NjNjYWM1ZWUzNGNjYzA0ZDgwYjE3ZTc4OTBjNGMxMGQ2NDllZGI2YTdhYjYxYWE5ZmY4ZDY3IiwidHlwZSI6IndlYjNhdXRoX3RocmVzaG9sZF9rZXkiLCJjdXJ2ZSI6InNlY3AyNTZrMSJ9XSwicHJvZmlsZUltYWdlIjoiaHR0cHM6Ly9jZG4uYXV0aDAuY29tL2F2YXRhcnMvZGVmYXVsdC5wbmciLCJ2ZXJpZmllciI6IndlYjNhdXRoIiwiYXV0aENvbm5lY3Rpb25JZCI6IndlYjNhdXRoIiwidmVyaWZpZXJJZCI6Im9hdXRoMnxLYWthb3w0NTMzMjIwOTgwIiwidXNlcklkIjoib2F1dGgyfEtha2FvfDQ1MzMyMjA5ODAiLCJhZ2dyZWdhdGVWZXJpZmllciI6IndlYjNhdXRoLWF1dGgwLWtha2FvLXNhcHBoaXJlLWRldm5ldCIsImdyb3VwZWRBdXRoQ29ubmVjdGlvbklkIjoid2ViM2F1dGgtYXV0aDAta2FrYW8tc2FwcGhpcmUtZGV2bmV0IiwiZXhwIjoxNzYyNTkyNDMzfQ.2MYbGEPET8t5NpfJXT7l1Cz2wpPQecGaQ7DazQi08akBuqhK39TagMI22oY9QEvS7j7ltGqTMPOBm5r9mffBdg',
      walletAddress: '0xeF2e96d9ed9949a03cb47A200Fd0e4486b4678D2',
    },
  };

  const handleLeader1Click = async () => {
    console.log('🔵 Leader 1 로그인 시도...');
    const { idToken, walletAddress } = tempAccounts.leader1;

    if (idToken === '이후적을예정' || walletAddress === '이후적을예정') {
      console.error('❌ Leader 1 계정 정보가 설정되지 않았습니다.');
      alert('Leader 1 계정 정보를 먼저 설정해주세요.');
      return;
    }

    const result = await handleWeb3AuthLogin(idToken, walletAddress);
    if (result.success) {
      console.log('✅ Leader 1 로그인 완료');
      setIsExpanded(false);
    } else {
      console.error('❌ Leader 1 로그인 실패:', result.error);
      alert('로그인에 실패했습니다: ' + result.error);
    }
  };

  const handleLeader2Click = async () => {
    console.log('🔵 Leader 2 로그인 시도...');
    const { idToken, walletAddress } = tempAccounts.leader2;

    if (idToken === '이후적을예정' || walletAddress === '이후적을예정') {
      console.error('❌ Leader 2 계정 정보가 설정되지 않았습니다.');
      alert('Leader 2 계정 정보를 먼저 설정해주세요.');
      return;
    }

    const result = await handleWeb3AuthLogin(idToken, walletAddress);
    if (result.success) {
      console.log('✅ Leader 2 로그인 완료');
      setIsExpanded(false);
    } else {
      console.error('❌ Leader 2 로그인 실패:', result.error);
      alert('로그인에 실패했습니다: ' + result.error);
    }
  };

  const handleArtist1Click = async () => {
    console.log('🎨 Artist 1 로그인 시도...');
    const { idToken, walletAddress } = tempAccounts.artist1;

    if (idToken === '이후적을예정' || walletAddress === '이후적을예정') {
      console.error('❌ Artist 1 계정 정보가 설정되지 않았습니다.');
      alert('Artist 1 계정 정보를 먼저 설정해주세요.');
      return;
    }

    const result = await handleWeb3AuthLogin(idToken, walletAddress);
    if (result.success) {
      console.log('✅ Artist 1 로그인 완료');
      setIsExpanded(false);
    } else {
      console.error('❌ Artist 1 로그인 실패:', result.error);
      alert('로그인에 실패했습니다: ' + result.error);
    }
  };

  const handleArtist2Click = async () => {
    console.log('🎨 Artist 2 로그인 시도...');
    const { idToken, walletAddress } = tempAccounts.artist2;

    if (idToken === '이후적을예정' || walletAddress === '이후적을예정') {
      console.error('❌ Artist 2 계정 정보가 설정되지 않았습니다.');
      alert('Artist 2 계정 정보를 먼저 설정해주세요.');
      return;
    }

    const result = await handleWeb3AuthLogin(idToken, walletAddress);
    if (result.success) {
      console.log('✅ Artist 2 로그인 완료');
      setIsExpanded(false);
    } else {
      console.error('❌ Artist 2 로그인 실패:', result.error);
      alert('로그인에 실패했습니다: ' + result.error);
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
              onClick={handleLeader2Click}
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
              onClick={handleArtist2Click}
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
