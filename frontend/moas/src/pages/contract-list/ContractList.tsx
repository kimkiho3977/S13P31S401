/**
 * ContractList Page
 *
 * Description:
 * 리더가 자신의 계약을 관리하는 페이지
 * - 전체/진행중/완료/정산완료 필터링
 * - 페이지네이션
 */

import { useState } from 'react';
import { LeaderSidebar } from '../leader-project-list/components/LeaderSidebar';
import { Pagination } from '../leader-project-list/components/Pagination';
import { NFTCardSimple } from './components/NFTCardSimple';
import type { Contract } from '@/types/contract';

const DUMMY_CONTRACTS: Contract[] = [
  {
    contractId: 105,
    title: '알파 프로젝트 UI/UX 디자인 계약',
    description:
      '프로젝트 기간 동안 주 2회 오프라인 미팅이 필요하며, 최종 결과물은 Figma 파일로 전달합니다.',
    startAt: '2023-11-15T09:00:00Z',
    endAt: '2024-02-15T18:00:00Z',
    totalAmount: 5000000,
    status: 'PENDING',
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
  },
  {
    contractId: 106,
    title: '베타 프로젝트 백엔드 개발 계약',
    description:
      'REST API 개발 및 데이터베이스 설계를 담당합니다. Spring Boot 사용 예정입니다.',
    startAt: '2023-12-01T09:00:00Z',
    endAt: '2024-03-01T18:00:00Z',
    totalAmount: 8000000,
    status: 'COMPLETED',
    createdAt: '2023-11-15T10:00:00Z',
    project: {
      projectId: 13,
      title: '베타 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 23,
      nickname: '백엔드김',
    },
    nftInfo: {
      tokenId: '0x5678...abcd',
      mintTxHash: '0x456def789abc012345678901234567890defab',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xdef.../102',
    },
  },
  {
    contractId: 107,
    title: '감마 프로젝트 일러스트 작업',
    description:
      '캐릭터 디자인 및 배경 일러스트 작업입니다. 총 20장의 일러스트가 필요합니다.',
    startAt: '2023-10-01T09:00:00Z',
    endAt: '2023-12-31T18:00:00Z',
    totalAmount: 6000000,
    status: 'SETTLED',
    createdAt: '2023-09-20T10:00:00Z',
    project: {
      projectId: 14,
      title: '감마 프로젝트',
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
    contractId: 108,
    title: '델타 프로젝트 영상 편집',
    description:
      '유튜브 컨텐츠 영상 편집 작업입니다. 주 2회 업로드 기준으로 총 24개의 영상을 제작합니다.',
    startAt: '2024-01-01T09:00:00Z',
    endAt: '2024-03-31T18:00:00Z',
    totalAmount: 7200000,
    status: 'ACCEPTED',
    createdAt: '2023-12-15T10:00:00Z',
    project: {
      projectId: 15,
      title: '델타 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 25,
      nickname: '편집자정',
    },
    nftInfo: {
      tokenId: '0x9abc...ef01',
      mintTxHash: '0x789abc012def345678901234567890ab1234cdef',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x789.../103',
    },
  },
  {
    contractId: 109,
    title: '입실론 프로젝트 웹 퍼블리싱',
    description:
      '반응형 웹사이트 퍼블리싱 작업입니다. HTML, CSS, JavaScript를 사용합니다.',
    startAt: '2023-11-20T09:00:00Z',
    endAt: '2024-01-20T18:00:00Z',
    totalAmount: 4500000,
    status: 'COMPLETED',
    createdAt: '2023-11-05T10:00:00Z',
    project: {
      projectId: 16,
      title: '입실론 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 26,
      nickname: '퍼블리셔강',
    },
  },
  {
    contractId: 110,
    title: '제타 프로젝트 사운드 디자인',
    description:
      '게임 배경음악 및 효과음 제작입니다. 총 30개의 사운드 파일이 필요합니다.',
    startAt: '2023-09-01T09:00:00Z',
    endAt: '2023-11-30T18:00:00Z',
    totalAmount: 9000000,
    status: 'SETTLED',
    createdAt: '2023-08-15T10:00:00Z',
    project: {
      projectId: 17,
      title: '제타 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 27,
      nickname: '사운드조',
    },
    nftInfo: {
      tokenId: '0xdef1...2345',
      mintTxHash: '0xabc123def456789012345678901234567890cdef',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xabc.../104',
    },
  },
  {
    contractId: 111,
    title: '이타 프로젝트 모바일 앱 개발',
    description:
      'React Native를 활용한 크로스 플랫폼 모바일 앱 개발입니다. iOS와 Android 모두 지원합니다.',
    startAt: '2024-02-01T09:00:00Z',
    endAt: '2024-05-31T18:00:00Z',
    totalAmount: 12000000,
    status: 'ACCEPTED',
    createdAt: '2024-01-15T10:00:00Z',
    project: {
      projectId: 18,
      title: '이타 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 28,
      nickname: '모바일윤',
    },
    nftInfo: {
      tokenId: '0xabc2...3456',
      mintTxHash: '0xdef456abc789012345678901234567890abc1234',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xdef.../105',
    },
  },
  {
    contractId: 112,
    title: '세타 프로젝트 3D 모델링',
    description:
      '게임 캐릭터 3D 모델링 작업입니다. Blender를 사용하며, 총 15개의 캐릭터가 필요합니다.',
    startAt: '2023-08-01T09:00:00Z',
    endAt: '2023-10-31T18:00:00Z',
    totalAmount: 10500000,
    status: 'SETTLED',
    createdAt: '2023-07-15T10:00:00Z',
    project: {
      projectId: 19,
      title: '세타 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 29,
      nickname: '모델러서',
    },
  },
  {
    contractId: 113,
    title: '카파 프로젝트 데이터 분석',
    description:
      '사용자 행동 데이터 분석 및 시각화 작업입니다. Python과 Tableau를 활용합니다.',
    startAt: '2024-01-15T09:00:00Z',
    endAt: '2024-03-15T18:00:00Z',
    totalAmount: 6500000,
    status: 'ACCEPTED',
    createdAt: '2024-01-01T10:00:00Z',
    project: {
      projectId: 20,
      title: '카파 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 30,
      nickname: '분석가한',
    },
    nftInfo: {
      tokenId: '0x7890...abcd',
      mintTxHash: '0x123def456abc789012345678901234567890abcd',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x123.../106',
    },
  },
  {
    contractId: 114,
    title: '람다 프로젝트 콘텐츠 기획',
    description:
      '마케팅 콘텐츠 기획 및 카피라이팅 작업입니다. 월 20건의 콘텐츠를 제작합니다.',
    startAt: '2023-12-01T09:00:00Z',
    endAt: '2024-02-29T18:00:00Z',
    totalAmount: 5500000,
    status: 'COMPLETED',
    createdAt: '2023-11-20T10:00:00Z',
    project: {
      projectId: 21,
      title: '람다 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 31,
      nickname: '기획자오',
    },
    nftInfo: {
      tokenId: '0x4567...ef12',
      mintTxHash: '0x456abc789def012345678901234567890defabcd',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x456.../107',
    },
  },
  {
    contractId: 115,
    title: '뮤 프로젝트 블록체인 스마트컨트랙트',
    description:
      'Solidity를 활용한 스마트 컨트랙트 개발 및 배포입니다. ERC-721 NFT 구현이 포함됩니다.',
    startAt: '2023-10-15T09:00:00Z',
    endAt: '2024-01-15T18:00:00Z',
    totalAmount: 15000000,
    status: 'SETTLED',
    createdAt: '2023-10-01T10:00:00Z',
    project: {
      projectId: 22,
      title: '뮤 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 32,
      nickname: '블록체인권',
    },
  },
  {
    contractId: 116,
    title: '뉴 프로젝트 보안 컨설팅',
    description:
      '웹 애플리케이션 보안 취약점 진단 및 대응 방안 수립입니다. 침투 테스트를 포함합니다.',
    startAt: '2024-02-01T09:00:00Z',
    endAt: '2024-04-30T18:00:00Z',
    totalAmount: 18000000,
    status: 'ACCEPTED',
    createdAt: '2024-01-20T10:00:00Z',
    project: {
      projectId: 23,
      title: '뉴 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 33,
      nickname: '보안전문가신',
    },
    nftInfo: {
      tokenId: '0x8901...cdef',
      mintTxHash: '0x789abc012def345678901234567890abcdef1234',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x789.../108',
    },
  },
  {
    contractId: 117,
    title: '크시 프로젝트 게임 시나리오 작성',
    description:
      'RPG 게임 시나리오 및 퀘스트 작성 작업입니다. 총 50개의 퀘스트를 작성합니다.',
    startAt: '2023-09-15T09:00:00Z',
    endAt: '2023-12-15T18:00:00Z',
    totalAmount: 7800000,
    status: 'COMPLETED',
    createdAt: '2023-09-01T10:00:00Z',
    project: {
      projectId: 24,
      title: '크시 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 34,
      nickname: '작가유',
    },
  },
  {
    contractId: 118,
    title: '오미크론 프로젝트 번역 및 로컬라이제이션',
    description:
      '영어-한국어 게임 번역 및 로컬라이징 작업입니다. 약 10만 단어 분량입니다.',
    startAt: '2024-01-01T09:00:00Z',
    endAt: '2024-03-31T18:00:00Z',
    totalAmount: 9500000,
    status: 'ACCEPTED',
    createdAt: '2023-12-20T10:00:00Z',
    project: {
      projectId: 25,
      title: '오미크론 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 35,
      nickname: '번역가임',
    },
    nftInfo: {
      tokenId: '0xbc12...3456',
      mintTxHash: '0xabc123def456789012345678901234567890ef12',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xabc.../109',
    },
  },
  {
    contractId: 119,
    title: '파이 프로젝트 AI 모델 개발',
    description:
      '자연어 처리 AI 모델 개발 및 학습입니다. PyTorch와 TensorFlow를 사용합니다.',
    startAt: '2023-11-01T09:00:00Z',
    endAt: '2024-02-29T18:00:00Z',
    totalAmount: 20000000,
    status: 'SETTLED',
    createdAt: '2023-10-15T10:00:00Z',
    project: {
      projectId: 26,
      title: '파이 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 36,
      nickname: 'AI연구원장',
    },
  },
  {
    contractId: 120,
    title: '로 프로젝트 인프라 구축',
    description:
      'AWS 클라우드 인프라 설계 및 구축입니다. Docker와 Kubernetes를 활용합니다.',
    startAt: '2024-01-15T09:00:00Z',
    endAt: '2024-04-15T18:00:00Z',
    totalAmount: 13000000,
    status: 'ACCEPTED',
    createdAt: '2024-01-01T10:00:00Z',
    project: {
      projectId: 27,
      title: '로 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 37,
      nickname: '데브옵스고',
    },
    nftInfo: {
      tokenId: '0xcd23...4567',
      mintTxHash: '0xdef456789abc012345678901234567890abc2345',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xdef.../110',
    },
  },
  {
    contractId: 121,
    title: '시그마 프로젝트 QA 테스팅',
    description:
      '웹 애플리케이션 품질 보증 및 테스트 자동화입니다. Selenium과 Jest를 사용합니다.',
    startAt: '2023-10-01T09:00:00Z',
    endAt: '2023-12-31T18:00:00Z',
    totalAmount: 5800000,
    status: 'COMPLETED',
    createdAt: '2023-09-15T10:00:00Z',
    project: {
      projectId: 28,
      title: '시그마 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 38,
      nickname: 'QA엔지니어송',
    },
    nftInfo: {
      tokenId: '0xde34...5678',
      mintTxHash: '0x123456abc789def012345678901234567890bc23',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x123.../111',
    },
  },
  {
    contractId: 122,
    title: '타우 프로젝트 브랜딩 디자인',
    description:
      '기업 브랜드 아이덴티티 및 로고 디자인 작업입니다. 브랜드 가이드라인을 포함합니다.',
    startAt: '2023-11-01T09:00:00Z',
    endAt: '2024-01-31T18:00:00Z',
    totalAmount: 8500000,
    status: 'SETTLED',
    createdAt: '2023-10-20T10:00:00Z',
    project: {
      projectId: 29,
      title: '타우 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 39,
      nickname: '브랜딩디자이너배',
    },
  },
  {
    contractId: 123,
    title: '업실론 프로젝트 챗봇 개발',
    description:
      '고객 응대 챗봇 개발 및 자연어 처리 엔진 구축입니다. DialogFlow를 활용합니다.',
    startAt: '2024-02-01T09:00:00Z',
    endAt: '2024-05-31T18:00:00Z',
    totalAmount: 11000000,
    status: 'ACCEPTED',
    createdAt: '2024-01-15T10:00:00Z',
    project: {
      projectId: 30,
      title: '업실론 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 40,
      nickname: '챗봇개발자노',
    },
    nftInfo: {
      tokenId: '0xef45...6789',
      mintTxHash: '0x456789abcdef012345678901234567890cdef345',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x456.../112',
    },
  },
  {
    contractId: 124,
    title: '파이 프로젝트 워드프레스 커스터마이징',
    description:
      '워드프레스 테마 커스터마이징 및 플러그인 개발입니다. PHP와 JavaScript를 사용합니다.',
    startAt: '2023-09-01T09:00:00Z',
    endAt: '2023-11-30T18:00:00Z',
    totalAmount: 4200000,
    status: 'COMPLETED',
    createdAt: '2023-08-20T10:00:00Z',
    project: {
      projectId: 31,
      title: '파이 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 41,
      nickname: '워드프레스개발자문',
    },
  },
  {
    contractId: 125,
    title: '카이 프로젝트 이메일 마케팅 자동화',
    description:
      '이메일 마케팅 자동화 시스템 구축입니다. Mailchimp API를 활용합니다.',
    startAt: '2024-01-01T09:00:00Z',
    endAt: '2024-03-31T18:00:00Z',
    totalAmount: 7000000,
    status: 'ACCEPTED',
    createdAt: '2023-12-15T10:00:00Z',
    project: {
      projectId: 32,
      title: '카이 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 42,
      nickname: '마케팅개발자양',
    },
    nftInfo: {
      tokenId: '0xf056...789a',
      mintTxHash: '0x56789abcdef012345678901234567890def4456',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x567.../113',
    },
  },
  {
    contractId: 126,
    title: '프시 프로젝트 VR 콘텐츠 제작',
    description:
      '가상현실 교육 콘텐츠 제작입니다. Unity와 Oculus SDK를 사용합니다.',
    startAt: '2023-10-01T09:00:00Z',
    endAt: '2024-01-31T18:00:00Z',
    totalAmount: 16000000,
    status: 'SETTLED',
    createdAt: '2023-09-15T10:00:00Z',
    project: {
      projectId: 33,
      title: '프시 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 43,
      nickname: 'VR개발자홍',
    },
  },
  {
    contractId: 127,
    title: '오메가 프로젝트 모션 그래픽',
    description:
      '브랜드 홍보 영상용 모션 그래픽 제작입니다. After Effects를 사용합니다.',
    startAt: '2024-01-15T09:00:00Z',
    endAt: '2024-03-15T18:00:00Z',
    totalAmount: 6800000,
    status: 'ACCEPTED',
    createdAt: '2024-01-01T10:00:00Z',
    project: {
      projectId: 34,
      title: '오메가 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 44,
      nickname: '모션디자이너차',
    },
    nftInfo: {
      tokenId: '0x0167...89ab',
      mintTxHash: '0x6789abcdef012345678901234567890ef45567',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x678.../114',
    },
  },
  {
    contractId: 128,
    title: '알레프 프로젝트 API 문서화',
    description:
      'RESTful API 문서화 작업입니다. Swagger와 Postman을 활용합니다.',
    startAt: '2023-11-01T09:00:00Z',
    endAt: '2024-01-31T18:00:00Z',
    totalAmount: 3500000,
    status: 'COMPLETED',
    createdAt: '2023-10-20T10:00:00Z',
    project: {
      projectId: 35,
      title: '알레프 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 45,
      nickname: '기술문서작성자천',
    },
    nftInfo: {
      tokenId: '0x1278...9abc',
      mintTxHash: '0x789abcdef012345678901234567890f056678',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x789.../115',
    },
  },
  {
    contractId: 129,
    title: '베트 프로젝트 SEO 최적화',
    description:
      '웹사이트 검색엔진 최적화 작업입니다. 기술적 SEO와 콘텐츠 최적화를 포함합니다.',
    startAt: '2024-01-01T09:00:00Z',
    endAt: '2024-04-30T18:00:00Z',
    totalAmount: 5200000,
    status: 'ACCEPTED',
    createdAt: '2023-12-20T10:00:00Z',
    project: {
      projectId: 36,
      title: '베트 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 46,
      nickname: 'SEO전문가허',
    },
    nftInfo: {
      tokenId: '0x2389...abcd',
      mintTxHash: '0x89abcdef012345678901234567890f167789',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x89a.../116',
    },
  },
  {
    contractId: 130,
    title: '기멜 프로젝트 IoT 시스템 개발',
    description:
      '스마트홈 IoT 시스템 개발 및 센서 연동입니다. Arduino와 Raspberry Pi를 사용합니다.',
    startAt: '2023-10-15T09:00:00Z',
    endAt: '2024-02-15T18:00:00Z',
    totalAmount: 14000000,
    status: 'SETTLED',
    createdAt: '2023-10-01T10:00:00Z',
    project: {
      projectId: 37,
      title: '기멜 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 47,
      nickname: 'IoT개발자표',
    },
  },
  {
    contractId: 131,
    title: '달레트 프로젝트 크롬 확장 프로그램',
    description:
      '생산성 향상을 위한 크롬 확장 프로그램 개발입니다. JavaScript와 Chrome API를 사용합니다.',
    startAt: '2024-02-01T09:00:00Z',
    endAt: '2024-04-30T18:00:00Z',
    totalAmount: 4800000,
    status: 'ACCEPTED',
    createdAt: '2024-01-20T10:00:00Z',
    project: {
      projectId: 38,
      title: '달레트 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 48,
      nickname: '확장프로그램개발자민',
    },
    nftInfo: {
      tokenId: '0x349a...bcde',
      mintTxHash: '0x9abcdef012345678901234567890f2678890',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0x9ab.../117',
    },
  },
  {
    contractId: 132,
    title: '헤 프로젝트 전자책 편집 디자인',
    description:
      '전자책 레이아웃 디자인 및 편집 작업입니다. InDesign과 ePub 형식을 사용합니다.',
    startAt: '2023-12-01T09:00:00Z',
    endAt: '2024-02-29T18:00:00Z',
    totalAmount: 3800000,
    status: 'COMPLETED',
    createdAt: '2023-11-20T10:00:00Z',
    project: {
      projectId: 39,
      title: '헤 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 49,
      nickname: '편집디자이너소',
    },
  },
  {
    contractId: 133,
    title: '바브 프로젝트 결제 시스템 연동',
    description:
      '전자결제 시스템 연동 및 PG사 API 통합입니다. 이니시스와 토스페이먼츠를 지원합니다.',
    startAt: '2024-01-15T09:00:00Z',
    endAt: '2024-04-15T18:00:00Z',
    totalAmount: 9800000,
    status: 'ACCEPTED',
    createdAt: '2024-01-01T10:00:00Z',
    project: {
      projectId: 40,
      title: '바브 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 50,
      nickname: '결제시스템개발자석',
    },
    nftInfo: {
      tokenId: '0x45ab...cdef',
      mintTxHash: '0xabcdef012345678901234567890f3789901',
      explorerUrl: 'https://mumbai.polygonscan.com/nft/0xabc.../118',
    },
  },
  {
    contractId: 134,
    title: '자인 프로젝트 패키지 디자인',
    description:
      '제품 패키지 디자인 작업입니다. 3D 목업과 인쇄용 파일을 제공합니다.',
    startAt: '2023-09-15T09:00:00Z',
    endAt: '2023-11-30T18:00:00Z',
    totalAmount: 6200000,
    status: 'SETTLED',
    createdAt: '2023-09-01T10:00:00Z',
    project: {
      projectId: 41,
      title: '자인 프로젝트',
    },
    leader: {
      userId: 5,
      nickname: '리더최',
    },
    artist: {
      userId: 51,
      nickname: '패키지디자이너전',
    },
  },
];

export type ContractFilterType = 'all' | 'in-progress' | 'completed' | 'settled';

// 프로젝트 카테고리 매핑
const PROJECT_CATEGORIES: Record<number, string> = {
  12: '디자인',
  13: '사진/영상/미디어',
  14: '디자인',
  15: '사진/영상/미디어',
  16: '디자인',
  17: '음악/공연',
  18: '사진/영상/미디어',
  19: '디자인',
  20: '사진/영상/미디어',
  21: '음악/공연',
  22: '사진/영상/미디어',
  23: '사진/영상/미디어',
  24: '음악/공연',
  25: '음악/공연',
  26: '사진/영상/미디어',
  27: '음악/공연',
  28: '음악/공연',
  29: '디자인',
  30: '음악/공연',
  31: '음악/공연',
  32: '음악/공연',
  33: '사진/영상/미디어',
  34: '디자인',
  35: '디자인',
  36: '디자인',
  37: '음악/공연',
  38: '사진/영상/미디어',
  39: '디자인',
  40: '사진/영상/미디어',
  41: '디자인',
};

const ITEMS_PER_PAGE = 12;

function ContractList() {
  // 상태 관리
  const [activeFilter, setActiveFilter] = useState<ContractFilterType>('all');
  const [currentPage, setCurrentPage] = useState(1);

  // 필터링된 계약
  const filteredContracts = DUMMY_CONTRACTS.filter((contract) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'in-progress') return contract.status === 'ACCEPTED';
    if (activeFilter === 'completed') return contract.status === 'COMPLETED';
    if (activeFilter === 'settled') return contract.status === 'SETTLED';
    return true;
  });

  // 페이지네이션
  const totalPages = Math.ceil(filteredContracts.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedContracts = filteredContracts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // 페이지 변경 핸들러
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 필터 변경 핸들러
  const handleFilterChange = (filter: string) => {
    // LeaderSidebar에서 오는 프로젝트 필터는 무시하고, 계약 필터만 처리
    if (filter === 'all' || filter === 'recruiting' || filter === 'closed') {
      return;
    }
    setActiveFilter(filter as ContractFilterType);
    setCurrentPage(1);
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* 좌측 사이드바 */}
      <LeaderSidebar
        activeFilter="all"
        onFilterChange={handleFilterChange}
        contractFilter={activeFilter}
        onContractFilterChange={setActiveFilter}
      />

      {/* 메인 콘텐츠 */}
      <main className="flex-1 px-16 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-moas-text">
            전체 계약
            <span className="ml-3 text-xl font-normal text-moas-gray-6">
              ({filteredContracts.length})
            </span>
          </h1>
        </div>

        {/* 계약 NFT 카드 그리드 */}
        {paginatedContracts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-3">
              {paginatedContracts.map((contract) => {
                const category = PROJECT_CATEGORIES[contract.project.projectId] || '디자인';
                return (
                  <NFTCardSimple
                    key={contract.contractId}
                    contract={contract}
                    category={category}
                  />
                );
              })}
            </div>

            {/* 페이지네이션 */}
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <p className="text-lg text-moas-gray-6">계약 내역이 없습니다.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default ContractList;
