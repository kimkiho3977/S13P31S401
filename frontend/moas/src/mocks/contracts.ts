/**
 * Contract Mock Data
 *
 * Description:
 * 계약 관련 목업 데이터
 * - ContractList 및 ContractViewPage에서 공통으로 사용
 * - 프로젝트 카테고리: 음악/공연, 사진/영상/미디어, 디자인
 */

import type { Contract } from '@/types/contract';

// 프로젝트 카테고리 매핑
export const PROJECT_CATEGORIES: Record<number, string> = {
  12: '디자인',
  13: '사진/영상/미디어',
  14: '디자인',
  15: '음악/공연',
  16: '디자인',
  17: '음악/공연',
  18: '사진/영상/미디어',
  19: '디자인',
  20: '디자인',
  21: '사진/영상/미디어',
  22: '사진/영상/미디어',
  23: '디자인',
  24: '음악/공연',
  25: '사진/영상/미디어',
  26: '디자인',
  27: '사진/영상/미디어',
  28: '디자인',
  29: '디자인',
  30: '음악/공연',
  31: '디자인',
  32: '사진/영상/미디어',
  33: '디자인',
  34: '사진/영상/미디어',
  35: '음악/공연',
  36: '디자인',
  37: '사진/영상/미디어',
  38: '디자인',
  39: '음악/공연',
  40: '사진/영상/미디어',
  41: '디자인',
  42: '음악/공연',
};

// TODO: API 연동 시 제거할 더미 데이터
export const DUMMY_CONTRACTS: Contract[] = [
  {
    contractId: 105,
    title: '알파 프로젝트 UI/UX 디자인 계약',
    description:
      '프로젝트 기간 동안 주 2회 오프라인 미팅이 필요하며, 최종 결과물은 Figma 파일로 전달합니다. 디자인 시스템 구축, 와이어프레임 제작, 프로토타입 개발, 사용자 테스트를 포함합니다.',
    startAt: '2023-11-15T09:00:00Z',
    endAt: '2024-02-15T18:00:00Z',
    totalAmount: 5000000,
    status: 'ACCEPTED',
    createdAt: '2023-10-28T10:00:00Z',
    project: {
      projectId: 12,
      title: '알파 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 22,
      nickname: '개발자박',
    },
    nftInfo: {
      tokenId: '0x1234...cdef',
      mintTxHash: '0x123abc456def789012345678901234567890abcd',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xabc.../101',
    },
  },
  {
    contractId: 106,
    title: '여름 앨범 작곡 계약서',
    description:
      '총 5곡의 작곡 및 편곡 작업을 진행합니다. 데모 트랙 제작 후 피드백 반영하여 최종 음원을 납품합니다. 주 1회 진행 상황을 공유하며, 저작권은 양측이 공동 소유합니다.',
    startAt: '2025-06-01T09:00:00Z',
    endAt: '2025-08-31T18:00:00Z',
    totalAmount: 2500000,
    status: 'ACCEPTED',
    createdAt: '2025-05-26T10:00:00Z',
    project: {
      projectId: 15,
      title: '함께 만드는 여름 게릴 앨범',
    },
    leader: {
      userId: 8,
      nickname: '프로젝트리더김',
    },
    artist: {
      userId: 33,
      nickname: '작곡가박',
    },
    nftInfo: {
      tokenId: '0x2345...def1',
      mintTxHash: '0xabcd1234567890abcdef1234567890abcdef1234',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xdef.../106',
    },
  },
  {
    contractId: 107,
    title: '친환경 캠페인 디자인 계약서',
    description:
      '친환경 캠페인을 위한 브랜딩 작업입니다. 캠페인 로고 및 CI/BI 디자인, A2 사이즈 포스터 3종, SNS 콘텐츠 템플릿 10종을 제작합니다. 컨셉 시안은 3안을 제시하며, 최종 선택 후 디테일 작업을 진행합니다.',
    startAt: '2025-05-15T09:00:00Z',
    endAt: '2025-07-15T18:00:00Z',
    totalAmount: 3000000,
    status: 'COMPLETED',
    createdAt: '2025-05-11T10:00:00Z',
    project: {
      projectId: 20,
      title: '친환경 캠페인 브랜딩',
    },
    leader: {
      userId: 8,
      nickname: '프로젝트리더김',
    },
    artist: {
      userId: 45,
      nickname: '디자이너이',
    },
    nftInfo: {
      tokenId: '0x3456...ef12',
      mintTxHash: '0xbcde2345678901bcdef2345678901bcdef23456',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xbcd.../107',
    },
  },
  {
    contractId: 108,
    title: '스타트업 데모 영상 제작 계약서',
    description:
      '3분 분량의 제품 소개 영상을 제작합니다. 대표 인터뷰 촬영 및 편집, 모션 그래픽 및 자막 작업을 포함하며, 유튜브용과 SNS용 버전을 별도로 제공합니다. 촬영은 서울 소재 스튜디오에서 진행됩니다.',
    startAt: '2025-04-01T09:00:00Z',
    endAt: '2025-05-31T18:00:00Z',
    totalAmount: 4000000,
    status: 'ACCEPTED',
    createdAt: '2025-03-28T10:00:00Z',
    project: {
      projectId: 25,
      title: '스타트업 피칭 데모 제작',
    },
    leader: {
      userId: 8,
      nickname: '프로젝트리더김',
    },
    artist: {
      userId: 52,
      nickname: '영상감독최',
    },
    nftInfo: {
      tokenId: '0x4567...1234',
      mintTxHash: '0xcdef3456789012cdef3456789012cdef34567890',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xcde.../108',
    },
  },
  {
    contractId: 109,
    title: '유튜브 채널 영상 편집',
    description:
      '유튜브 채널용 영상 편집 작업입니다. 주 3회 업로드 기준으로 총 36개의 영상을 제작합니다. 컬러 그레이딩, 자막 삽입, 배경음악 믹싱, 섬네일 디자인을 포함합니다.',
    startAt: '2023-12-01T09:00:00Z',
    endAt: '2024-03-01T18:00:00Z',
    totalAmount: 8000000,
    status: 'COMPLETED',
    createdAt: '2023-11-15T10:00:00Z',
    project: {
      projectId: 13,
      title: '유튜브 채널 운영',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 23,
      nickname: '편집자김',
    },
    nftInfo: {
      tokenId: '0x5678...abcd',
      mintTxHash: '0x456def789abc012345678901234567890defab',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xdef.../102',
    },
  },
  {
    contractId: 110,
    title: '캐릭터 일러스트 작업',
    description:
      '게임 캐릭터 디자인 및 일러스트 작업입니다. 총 20장의 캐릭터 일러스트가 필요합니다. 각 캐릭터별 3가지 포즈와 표정 변화를 포함하며, 원화 및 컬러링 작업을 진행합니다.',
    startAt: '2023-10-01T09:00:00Z',
    endAt: '2023-12-31T18:00:00Z',
    totalAmount: 6000000,
    status: 'SETTLED',
    createdAt: '2023-09-20T10:00:00Z',
    project: {
      projectId: 14,
      title: '모바일 RPG 게임 개발',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 24,
      nickname: '일러스트이',
    },
  },
  {
    contractId: 111,
    title: '기업 홍보 영상 촬영',
    description:
      '기업 홍보 영상 촬영 및 제작입니다. 5분 분량의 영상으로 회사 소개, 제품 라인업, 인터뷰를 포함합니다. 드론 촬영, 4K 고화질 촬영, 전문 조명 장비를 사용합니다.',
    startAt: '2024-01-01T09:00:00Z',
    endAt: '2024-03-31T18:00:00Z',
    totalAmount: 7200000,
    status: 'ACCEPTED',
    createdAt: '2023-12-15T10:00:00Z',
    project: {
      projectId: 18,
      title: '기업 홍보 콘텐츠 제작',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 25,
      nickname: '영상감독정',
    },
    nftInfo: {
      tokenId: '0x9abc...ef01',
      mintTxHash: '0x789abc012def345678901234567890ab1234cdef',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x789.../103',
    },
  },
  {
    contractId: 112,
    title: '웹사이트 UI 디자인',
    description:
      '반응형 웹사이트 UI 디자인 작업입니다. 메인 페이지, 소개 페이지, 제품 페이지, 문의 페이지 디자인을 제작합니다. 모바일, 태블릿, 데스크톱 3가지 디바이스 대응 디자인을 제공합니다.',
    startAt: '2023-11-20T09:00:00Z',
    endAt: '2024-01-20T18:00:00Z',
    totalAmount: 4500000,
    status: 'COMPLETED',
    createdAt: '2023-11-05T10:00:00Z',
    project: {
      projectId: 16,
      title: '기업 웹사이트 리뉴얼',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 26,
      nickname: 'UI디자이너강',
    },
  },
  {
    contractId: 113,
    title: '게임 배경음악 작곡',
    description:
      '게임 배경음악 및 효과음 제작입니다. 총 30개의 사운드 파일이 필요합니다. 메인 테마곡 1곡, 스테이지별 BGM 5곡, 효과음 24개를 제작하며, WAV 및 OGG 포맷으로 제공합니다.',
    startAt: '2023-09-01T09:00:00Z',
    endAt: '2023-11-30T18:00:00Z',
    totalAmount: 9000000,
    status: 'SETTLED',
    createdAt: '2023-08-15T10:00:00Z',
    project: {
      projectId: 17,
      title: '인디 게임 사운드 제작',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 27,
      nickname: '작곡가조',
    },
    nftInfo: {
      tokenId: '0xdef1...2345',
      mintTxHash: '0xabc123def456789012345678901234567890cdef',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xabc.../104',
    },
  },
  {
    contractId: 114,
    title: '제품 사진 촬영',
    description:
      '전자제품 상품 사진 촬영 작업입니다. 총 50개 제품에 대한 메인 컷, 상세 컷, 라이프스타일 컷을 촬영합니다. 스튜디오 촬영 및 후보정 작업을 포함합니다.',
    startAt: '2024-02-01T09:00:00Z',
    endAt: '2024-05-31T18:00:00Z',
    totalAmount: 12000000,
    status: 'ACCEPTED',
    createdAt: '2024-01-15T10:00:00Z',
    project: {
      projectId: 21,
      title: '전자제품 쇼핑몰 촬영',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 28,
      nickname: '사진작가윤',
    },
    nftInfo: {
      tokenId: '0xabc2...3456',
      mintTxHash: '0xdef456abc789012345678901234567890abc1234',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xdef.../105',
    },
  },
  {
    contractId: 115,
    title: '3D 프로덕트 렌더링',
    description:
      '제품 3D 모델링 및 렌더링 작업입니다. 총 15개의 제품에 대한 360도 뷰, 상세 컷을 제작합니다. 포토리얼리스틱 렌더링, 다양한 색상 옵션 렌더링을 포함합니다.',
    startAt: '2023-08-01T09:00:00Z',
    endAt: '2023-10-31T18:00:00Z',
    totalAmount: 10500000,
    status: 'SETTLED',
    createdAt: '2023-07-15T10:00:00Z',
    project: {
      projectId: 19,
      title: '3D 제품 비주얼 제작',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 29,
      nickname: '3D아티스트서',
    },
  },
  {
    contractId: 116,
    title: '다큐멘터리 편집',
    description:
      '환경 다큐멘터리 영상 편집 작업입니다. 총 60분 분량의 다큐멘터리를 제작합니다. 컷 편집, 컬러 그레이딩, 사운드 믹싱, 자막 작업을 포함합니다.',
    startAt: '2024-01-15T09:00:00Z',
    endAt: '2024-03-15T18:00:00Z',
    totalAmount: 6500000,
    status: 'ACCEPTED',
    createdAt: '2024-01-01T10:00:00Z',
    project: {
      projectId: 22,
      title: '환경 다큐멘터리 제작',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 30,
      nickname: '편집자한',
    },
    nftInfo: {
      tokenId: '0x7890...abcd',
      mintTxHash: '0x123def456abc789012345678901234567890abcd',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x123.../106',
    },
  },
  {
    contractId: 117,
    title: '브랜드 로고 디자인',
    description:
      '신규 브랜드 로고 및 아이덴티티 디자인 작업입니다. 로고 시안 5안 제작, 최종 선택 후 응용 디자인(명함, 레터헤드, 봉투)을 제작합니다. 브랜드 가이드라인 문서를 포함합니다.',
    startAt: '2023-12-01T09:00:00Z',
    endAt: '2024-02-29T18:00:00Z',
    totalAmount: 5500000,
    status: 'COMPLETED',
    createdAt: '2023-11-20T10:00:00Z',
    project: {
      projectId: 23,
      title: '신규 브랜드 런칭',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 31,
      nickname: '브랜드디자이너오',
    },
    nftInfo: {
      tokenId: '0x4567...ef12',
      mintTxHash: '0x456abc789def012345678901234567890defabcd',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x456.../107',
    },
  },
  {
    contractId: 118,
    title: '뮤직비디오 제작',
    description:
      '인디 뮤지션 뮤직비디오 제작입니다. 3분 30초 분량의 뮤직비디오로 스토리 기획, 촬영, 편집을 포함합니다. 야외 및 스튜디오 촬영, 컬러 그레이딩, VFX 작업을 진행합니다.',
    startAt: '2023-10-15T09:00:00Z',
    endAt: '2024-01-15T18:00:00Z',
    totalAmount: 15000000,
    status: 'SETTLED',
    createdAt: '2023-10-01T10:00:00Z',
    project: {
      projectId: 27,
      title: '인디 뮤직비디오 제작',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 32,
      nickname: '영상감독권',
    },
  },
  {
    contractId: 119,
    title: '앱 UI/UX 디자인',
    description:
      '모바일 앱 UI/UX 디자인 작업입니다. 와이어프레임, 프로토타입, 최종 디자인을 제작합니다. iOS와 Android 가이드라인을 준수하며, 인터랙션 가이드를 포함합니다.',
    startAt: '2024-02-01T09:00:00Z',
    endAt: '2024-04-30T18:00:00Z',
    totalAmount: 18000000,
    status: 'ACCEPTED',
    createdAt: '2024-01-20T10:00:00Z',
    project: {
      projectId: 26,
      title: '헬스케어 앱 개발',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 33,
      nickname: 'UX디자이너신',
    },
    nftInfo: {
      tokenId: '0x8901...cdef',
      mintTxHash: '0x789abc012def345678901234567890abcdef1234',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x789.../108',
    },
  },
  {
    contractId: 120,
    title: '공연 실황 녹음',
    description:
      '라이브 콘서트 실황 녹음 및 믹싱 작업입니다. 멀티트랙 녹음, 후반 믹싱, 마스터링을 진행합니다. CD 발매용 및 스트리밍용 포맷으로 제공합니다.',
    startAt: '2023-09-15T09:00:00Z',
    endAt: '2023-12-15T18:00:00Z',
    totalAmount: 7800000,
    status: 'COMPLETED',
    createdAt: '2023-09-01T10:00:00Z',
    project: {
      projectId: 24,
      title: '라이브 콘서트 앨범 제작',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 34,
      nickname: '녹음엔지니어유',
    },
  },
  {
    contractId: 121,
    title: '웨딩 영상 촬영',
    description:
      '웨딩 메인 영상 및 스냅 영상 촬영입니다. 메인 영상 15분, 스냅 영상 5분 분량을 제작합니다. 본식 및 피로연 촬영, 드론 촬영, 컬러 그레이딩을 포함합니다.',
    startAt: '2024-01-01T09:00:00Z',
    endAt: '2024-03-31T18:00:00Z',
    totalAmount: 9500000,
    status: 'ACCEPTED',
    createdAt: '2023-12-20T10:00:00Z',
    project: {
      projectId: 32,
      title: '프리미엄 웨딩 영상 제작',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 35,
      nickname: '웨딩감독임',
    },
    nftInfo: {
      tokenId: '0xbc12...3456',
      mintTxHash: '0xabc123def456789012345678901234567890ef12',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xabc.../109',
    },
  },
  {
    contractId: 122,
    title: '패키지 디자인',
    description:
      '화장품 패키지 디자인 작업입니다. 박스 디자인, 라벨 디자인, 설명서 디자인을 제작합니다. 3D 목업과 인쇄용 파일(AI, PDF)을 제공합니다.',
    startAt: '2023-11-01T09:00:00Z',
    endAt: '2024-02-29T18:00:00Z',
    totalAmount: 20000000,
    status: 'SETTLED',
    createdAt: '2023-10-15T10:00:00Z',
    project: {
      projectId: 28,
      title: '화장품 브랜드 패키징',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 36,
      nickname: '패키지디자이너장',
    },
  },
  {
    contractId: 123,
    title: '인터뷰 영상 촬영',
    description:
      '기업 CEO 인터뷰 영상 촬영 및 편집입니다. 총 10편의 인터뷰 영상을 제작합니다. 각 편당 5분 분량으로 스튜디오 촬영, 자막, 그래픽 작업을 포함합니다.',
    startAt: '2024-01-15T09:00:00Z',
    endAt: '2024-04-15T18:00:00Z',
    totalAmount: 13000000,
    status: 'ACCEPTED',
    createdAt: '2024-01-01T10:00:00Z',
    project: {
      projectId: 34,
      title: '경영진 인터뷰 시리즈',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 37,
      nickname: '다큐감독고',
    },
    nftInfo: {
      tokenId: '0xcd23...4567',
      mintTxHash: '0xdef456789abc012345678901234567890abc2345',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xdef.../110',
    },
  },
  {
    contractId: 124,
    title: '전시회 포스터 디자인',
    description:
      '미술 전시회 포스터 및 홍보물 디자인입니다. A2 포스터, 엽서, 초대장, 배너 디자인을 제작합니다. 전시 작품의 분위기를 반영한 감성적 디자인을 제공합니다.',
    startAt: '2023-10-01T09:00:00Z',
    endAt: '2023-12-31T18:00:00Z',
    totalAmount: 5800000,
    status: 'COMPLETED',
    createdAt: '2023-09-15T10:00:00Z',
    project: {
      projectId: 29,
      title: '현대미술 전시회 홍보',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 38,
      nickname: '그래픽디자이너송',
    },
    nftInfo: {
      tokenId: '0xde34...5678',
      mintTxHash: '0x123456abc789def012345678901234567890bc23',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x123.../111',
    },
  },
  {
    contractId: 125,
    title: '재즈 앨범 믹싱',
    description:
      '재즈 앨범 믹싱 및 마스터링 작업입니다. 총 12곡의 믹싱과 마스터링을 진행합니다. 아날로그 느낌의 웜한 사운드를 구현하며, 스트리밍 및 CD 발매용 포맷으로 제공합니다.',
    startAt: '2023-11-01T09:00:00Z',
    endAt: '2024-01-31T18:00:00Z',
    totalAmount: 8500000,
    status: 'SETTLED',
    createdAt: '2023-10-20T10:00:00Z',
    project: {
      projectId: 30,
      title: '재즈 트리오 정규 앨범',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 39,
      nickname: '믹싱엔지니어배',
    },
  },
  {
    contractId: 126,
    title: '애니메이션 제작',
    description:
      '2D 애니메이션 제작입니다. 3분 분량의 홍보용 애니메이션을 제작합니다. 스토리보드, 캐릭터 디자인, 애니메이션, 후반 작업을 포함합니다.',
    startAt: '2024-02-01T09:00:00Z',
    endAt: '2024-05-31T18:00:00Z',
    totalAmount: 11000000,
    status: 'ACCEPTED',
    createdAt: '2024-01-15T10:00:00Z',
    project: {
      projectId: 37,
      title: '교육용 애니메이션 제작',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 40,
      nickname: '애니메이터노',
    },
    nftInfo: {
      tokenId: '0xef45...6789',
      mintTxHash: '0x456789abcdef012345678901234567890cdef345',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x456.../112',
    },
  },
  {
    contractId: 127,
    title: '인포그래픽 디자인',
    description:
      '데이터 시각화 인포그래픽 디자인입니다. 총 20개의 인포그래픽을 제작합니다. 복잡한 데이터를 이해하기 쉽게 시각화하며, 애니메이션 버전도 제공합니다.',
    startAt: '2023-09-01T09:00:00Z',
    endAt: '2023-11-30T18:00:00Z',
    totalAmount: 4200000,
    status: 'COMPLETED',
    createdAt: '2023-08-20T10:00:00Z',
    project: {
      projectId: 31,
      title: '연간 보고서 디자인',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 41,
      nickname: '정보디자이너문',
    },
  },
  {
    contractId: 128,
    title: '독립 공연 포스터 디자인',
    description:
      '소극장 공연을 위한 포스터 및 홍보 디자인 작업입니다. A2 포스터 디자인, 전단지 디자인, SNS 홍보 이미지 5종을 제작합니다. 공연의 분위기를 담은 감성적 디자인을 제공합니다.',
    startAt: '2024-02-15T09:00:00Z',
    endAt: '2024-03-15T18:00:00Z',
    totalAmount: 2800000,
    status: 'ACCEPTED',
    createdAt: '2024-02-10T10:00:00Z',
    project: {
      projectId: 42,
      title: '독립 공연 홍보',
    },
    leader: {
      userId: 9,
      nickname: '연극인손',
    },
    artist: {
      userId: 55,
      nickname: '포스터디자이너주',
    },
    nftInfo: {
      tokenId: '0xabc5...789d',
      mintTxHash: '0x789def012345678901234567890abcdef456789',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x789.../113',
    },
  },
  {
    contractId: 129,
    title: '모션 그래픽 디자인',
    description:
      '브랜드 홍보용 모션 그래픽 제작입니다. 15초 영상 3종, 30초 영상 2종을 제작합니다. After Effects를 사용하며, 로고 애니메이션과 키네틱 타이포그래피를 포함합니다.',
    startAt: '2024-01-10T09:00:00Z',
    endAt: '2024-02-28T18:00:00Z',
    totalAmount: 4500000,
    status: 'COMPLETED',
    createdAt: '2024-01-05T10:00:00Z',
    project: {
      projectId: 40,
      title: 'SNS 광고 영상 제작',
    },
    leader: {
      userId: 10,
      nickname: '마케터우',
    },
    artist: {
      userId: 56,
      nickname: '모션디자이너구',
    },
    nftInfo: {
      tokenId: '0xbcd6...890e',
      mintTxHash: '0x890abc123456789012345678901bcdef567890',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x890.../114',
    },
  },
  {
    contractId: 130,
    title: '클래식 연주 녹음',
    description:
      '클래식 피아노 연주 앨범 녹음입니다. 총 10곡의 스튜디오 녹음을 진행합니다. 그랜드 피아노 녹음, 후반 편집, 마스터링을 포함하며, 하이레졸루션 포맷으로 제공합니다.',
    startAt: '2023-11-01T09:00:00Z',
    endAt: '2024-02-29T18:00:00Z',
    totalAmount: 8000000,
    status: 'SETTLED',
    createdAt: '2023-10-25T10:00:00Z',
    project: {
      projectId: 35,
      title: '클래식 피아노 앨범',
    },
    leader: {
      userId: 11,
      nickname: '피아니스트류',
    },
    artist: {
      userId: 57,
      nickname: '레코딩엔지니어국',
    },
  },
  {
    contractId: 131,
    title: '출판 표지 디자인',
    description:
      '소설 표지 및 내지 디자인 작업입니다. 표지 시안 3종 제작 후 최종 디자인 확정, 내지 레이아웃 디자인을 진행합니다. 전자책 및 종이책 버전을 제공합니다.',
    startAt: '2024-01-01T09:00:00Z',
    endAt: '2024-03-31T18:00:00Z',
    totalAmount: 7000000,
    status: 'ACCEPTED',
    createdAt: '2023-12-15T10:00:00Z',
    project: {
      projectId: 33,
      title: '신작 소설 출판',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 42,
      nickname: '북디자이너양',
    },
    nftInfo: {
      tokenId: '0xf056...789a',
      mintTxHash: '0x56789abcdef012345678901234567890def4456',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x567.../115',
    },
  },
  {
    contractId: 132,
    title: '드론 촬영',
    description:
      '부동산 홍보용 드론 촬영 및 편집입니다. 총 5개 지역에 대한 항공 촬영을 진행합니다. 4K 고화질 촬영, 컬러 그레이딩, 배경음악 삽입을 포함합니다.',
    startAt: '2023-10-01T09:00:00Z',
    endAt: '2024-01-31T18:00:00Z',
    totalAmount: 16000000,
    status: 'SETTLED',
    createdAt: '2023-09-15T10:00:00Z',
    project: {
      projectId: 38,
      title: '부동산 홍보 영상',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 43,
      nickname: '드론촬영가홍',
    },
  },
  {
    contractId: 133,
    title: '전시 도록 디자인',
    description:
      '미술 전시 도록 편집 및 디자인입니다. 총 120페이지 분량으로 작품 사진 레이아웃, 작가 소개, 평론 텍스트 편집을 진행합니다. 인쇄용 파일 및 PDF 버전을 제공합니다.',
    startAt: '2024-01-15T09:00:00Z',
    endAt: '2024-03-15T18:00:00Z',
    totalAmount: 6800000,
    status: 'ACCEPTED',
    createdAt: '2024-01-01T10:00:00Z',
    project: {
      projectId: 36,
      title: '현대 조각 전시',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 44,
      nickname: '편집디자이너차',
    },
    nftInfo: {
      tokenId: '0x0167...89ab',
      mintTxHash: '0x6789abcdef012345678901234567890ef45567',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x678.../116',
    },
  },
  {
    contractId: 134,
    title: '라이브 스트리밍 촬영',
    description:
      '온라인 콘서트 라이브 스트리밍 촬영 및 송출입니다. 멀티캠 촬영, 실시간 믹싱, 스트리밍 송출을 진행합니다. 720p 및 1080p 화질을 지원합니다.',
    startAt: '2023-11-01T09:00:00Z',
    endAt: '2024-01-31T18:00:00Z',
    totalAmount: 3500000,
    status: 'COMPLETED',
    createdAt: '2023-10-20T10:00:00Z',
    project: {
      projectId: 39,
      title: '온라인 버스킹 콘서트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 45,
      nickname: '스트리밍PD천',
    },
    nftInfo: {
      tokenId: '0x1278...9abc',
      mintTxHash: '0x789abcdef012345678901234567890f056678',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x789.../117',
    },
  },
  {
    contractId: 135,
    title: '이모티콘 디자인',
    description:
      '카카오톡 이모티콘 디자인입니다. 기본 24종, 움직이는 이모티콘 16종을 제작합니다. 캐릭터 디자인, 애니메이션, 심사 제출용 파일을 제공합니다.',
    startAt: '2024-01-01T09:00:00Z',
    endAt: '2024-04-30T18:00:00Z',
    totalAmount: 5200000,
    status: 'ACCEPTED',
    createdAt: '2023-12-20T10:00:00Z',
    project: {
      projectId: 41,
      title: '캐릭터 이모티콘 출시',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 46,
      nickname: '이모티콘작가허',
    },
    nftInfo: {
      tokenId: '0x2389...abcd',
      mintTxHash: '0x89abcdef012345678901234567890f167789',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x89a.../118',
    },
  },
];
