// src/api/notification.ts

import apiClient from './axios';

// ===== 알림 타입 정의 =====
export type AlarmType =
  | 'APPLICATION_REJECTED' // 1. 아티스트 - 지원 거절
  | 'CONTRACT_OFFERED' // 2. 아티스트 - 계약서 제시
  | 'CONTRACT_REOFFERED' // 3. 아티스트 - 계약서 재전송
  | 'CONTRACT_WITHDRAWN' // 4. 아티스트 - 계약 제안 철회
  | 'PROJECT_COMPLETED' // 5. 아티스트 - 프로젝트 완료
  | 'CANCELLATION_REQUESTED_BY_LEADER' // 6. 아티스트 - 리더가 계약 취소 요청
  | 'CANCELLATION_APPROVED' // 7. 아티스트/리더 - 계약 취소 승인
  | 'NEW_APPLICATION_RECEIVED' // 8. 리더 - 새 지원
  | 'APPLICATION_CANCELED_BY_ARTIST' // 9. 리더 - 아티스트가 지원 취소
  | 'CONTRACT_DECLINED' // 10. 리더 - 계약 거절
  | 'CONTRACT_ACCEPTED_BY_ARTIST' // 11. 리더 - 계약 수락
  | 'CANCELLATION_REQUESTED_BY_ARTIST' // 12. 리더 - 아티스트가 계약 취소 요청
  | 'NFT_MINTED' // 14. 양측 - NFT 발행 완료
  | 'INQUIRY_ANSWERED'; // 15. 양측 - 문의 답변

// ===== API 응답 타입 =====
export interface NotificationResponse {
  notifications: RawNotification[];
  timestamp: number[];
}

export interface RawNotification {
  notificationId: number;
  alarmType: AlarmType;
  relatedId: number;
  isRead: boolean;
  createdAt: number[]; // [year, month, day, hour, minute, second]
}

// ===== 가공된 알림 데이터 타입 =====
export interface ProcessedNotification {
  id: number;
  type: AlarmType;
  isRead: boolean;
  createdAt: string; // ISO string
  relatedId: number;
  message: string;
  link: string;
  // 추가 데이터
  projectName?: string;
  artistNickname?: string;
  positionName?: string;
  inquiryTitle?: string;
}

// ===== 추가 API 응답 타입 =====

// 1. 지원서 목록 (APPLICATION_REJECTED용)
export interface MyApplicationsResponse {
  applications: ApplicationItem[];
  pageInfo: {
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface ApplicationItem {
  applicationId: number;
  status: string;
  appliedAt: string;
  projectPositionId: number;
  positionName: string;
  project: {
    projectId: number;
    title: string;
    thumbnailUrl: string;
    leaderId: number;
    leaderNickname: string;
    leaderProfileUrl: string | null;
  };
  contract: {
    contractId: number;
    status: string;
  } | null;
}

// 2. 계약서 상세
export interface ContractDetailResponse {
  contractId: number;
  title: string;
  description: string;
  startAt: string;
  endAt: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  project: {
    projectId: number;
    title: string;
    projectPositionId: number;
    positionName: string;
    categoryName: string;
  };
  leader: {
    userId: number;
    nickname: string;
  };
  artist: {
    userId: number;
    nickname: string;
  };
}

// 3. 지원서 상세
export interface ApplicationDetailResponse {
  applicationId: number;
  applicationStatus: string;
  createdAt: string;
  message: string;
  applicant: {
    userId: number;
    nickname: string;
    profileImageUrl: string;
    averageRating: number;
    reviewCount: number;
  };
  position: {
    projectPositionId: number;
    positionName: string;
    positionStatus: string;
  };
  portfolio: any;
}

// 4. 문의 상세
export interface InquiryDetailResponse {
  inquiryId: number;
  memberNickname: string;
  title: string;
  content: string;
  status: string;
  files: any[];
  comments: any[];
  createdAt: string;
  updatedAt: string;
}

// ===== API 함수들 =====

/**
 * 알림 목록 조회
 */
export const getNotifications = async (params: {
  page?: number;
  size?: number;
}): Promise<NotificationResponse> => {
  const response = await apiClient.get<NotificationResponse>('/notifications', {
    params: {
      page: params.page || 0,
      size: params.size || 50,
    },
  });
  return response.data;
};

/**
 * 알림 읽음 처리
 */
export const markNotificationAsRead = async (notificationId: number): Promise<void> => {
  await apiClient.patch(`/notifications/${notificationId}/read`);
};

/**
 * 전체 알림 읽음 처리
 */
export const markAllNotificationsAsRead = async (): Promise<void> => {
  await apiClient.patch('/notifications/read-all');
};

/**
 * 내 지원 현황 조회
 */
export const getMyApplications = async (params: {
  page?: number;
  size?: number;
}): Promise<MyApplicationsResponse> => {
  const response = await apiClient.get<MyApplicationsResponse>('/applications/me', {
    params: {
      page: params.page || 0,
      size: params.size || 50,
    },
  });
  return response.data;
};

/**
 * 계약서 상세 조회
 */
export const getContractDetail = async (contractId: number): Promise<ContractDetailResponse> => {
  const response = await apiClient.get<ContractDetailResponse>(`/contracts/${contractId}`);
  return response.data;
};

/**
 * 지원서 상세 조회
 */
export const getApplicationDetail = async (
  applicationId: number,
): Promise<ApplicationDetailResponse> => {
  const response = await apiClient.get<ApplicationDetailResponse>(
    `/applications/${applicationId}`,
  );
  return response.data;
};

/**
 * 문의 상세 조회
 */
export const getInquiryDetail = async (inquiryId: number): Promise<InquiryDetailResponse> => {
  const response = await apiClient.get<InquiryDetailResponse>(
    `/admin/inquiries/${inquiryId}`,
  );
  return response.data;
};

// ===== 유틸리티 함수 =====

/**
 * 배열 형태의 createdAt을 ISO string으로 변환
 */
export const convertCreatedAtToISO = (createdAt: number[]): string => {
  const [year, month, day, hour, minute, second] = createdAt;
  return new Date(year, month - 1, day, hour, minute, second).toISOString();
};

/**
 * 프로젝트명 truncate (12자 초과 시 ...)
 */
export const truncateProjectName = (name: string): string => {
  if (name.length > 12) {
    return name.substring(0, 12) + '...';
  }
  return name;
};

/**
 * 알림 메시지 생성 및 추가 데이터 가져오기
 */
export const processNotification = async (
  notification: RawNotification,
): Promise<ProcessedNotification> => {
  const { notificationId, alarmType, relatedId, isRead, createdAt } = notification;
  const createdAtISO = convertCreatedAtToISO(createdAt);

  let message = '';
  let link = '';
  let projectName = '';
  let artistNickname = '';
  let positionName = '';
  let inquiryTitle = '';

  try {
    switch (alarmType) {
      case 'APPLICATION_REJECTED': {
        // 1. 내 지원 조회 -> 프로젝트명, 썸네일
        const myApps = await getMyApplications({ size: 50 });
        const app = myApps.applications.find((a) => a.applicationId === relatedId);
        if (app) {
          projectName = truncateProjectName(app.project.title);
          message = `${projectName} 지원이 거절되었습니다.`;
          link = '/artist-project-list';
        }
        break;
      }

      case 'CONTRACT_OFFERED':
      case 'CONTRACT_REOFFERED':
      case 'CONTRACT_WITHDRAWN':
      case 'PROJECT_COMPLETED':
      case 'CANCELLATION_REQUESTED_BY_LEADER':
      case 'CANCELLATION_APPROVED': {
        // 2~7. 계약서 상세 조회
        const contract = await getContractDetail(relatedId);
        projectName = truncateProjectName(contract.project.title);

        if (alarmType === 'CONTRACT_OFFERED') {
          message = `${projectName} 프로젝트의 계약서가 도착했습니다.`;
        } else if (alarmType === 'CONTRACT_REOFFERED') {
          message = `${projectName} 계약서가 수정되어 재전송되었습니다.`;
        } else if (alarmType === 'CONTRACT_WITHDRAWN') {
          message = `${projectName} 계약 제안이 철회되었습니다.`;
        } else if (alarmType === 'PROJECT_COMPLETED') {
          message = `${projectName} 프로젝트가 완료 처리되었습니다. 정산 대기 상태로 변경되었습니다.`;
        } else if (alarmType === 'CANCELLATION_REQUESTED_BY_LEADER') {
          const leaderNickname = contract.leader.nickname;
          message = `${leaderNickname}님이 ${projectName} 계약 취소를 요청했습니다.`;
        } else if (alarmType === 'CANCELLATION_APPROVED') {
          message = `${projectName} 계약 취소가 관리자에 의해 승인되었습니다.`;
        }

        link = `/contract/${relatedId}`;
        break;
      }

      case 'NEW_APPLICATION_RECEIVED':
      case 'APPLICATION_CANCELED_BY_ARTIST': {
        // 8~9. 지원서 상세 조회
        const appDetail = await getApplicationDetail(relatedId);
        artistNickname = appDetail.applicant.nickname;
        positionName = appDetail.position.positionName;

        if (alarmType === 'NEW_APPLICATION_RECEIVED') {
          message = `${artistNickname}님이 ${positionName}에 새로 지원했습니다.`;
        } else {
          message = `${artistNickname}님이 ${positionName} 지원을 취소했습니다.`;
        }

        // projectId는 별도로 가져와야 할 수도 있지만 일단 임시로 처리
        link = `/applicant-list?applicationId=${relatedId}`;
        break;
      }

      case 'CONTRACT_DECLINED':
      case 'CONTRACT_ACCEPTED_BY_ARTIST':
      case 'CANCELLATION_REQUESTED_BY_ARTIST':
      case 'NFT_MINTED': {
        // 10~14. 계약서 상세 조회
        const contract = await getContractDetail(relatedId);
        projectName = truncateProjectName(contract.project.title);
        artistNickname = contract.artist.nickname;
        positionName = contract.project.positionName;

        if (alarmType === 'CONTRACT_DECLINED') {
          message = `${artistNickname}님이 ${projectName} 계약을 거절했습니다.`;
        } else if (alarmType === 'CONTRACT_ACCEPTED_BY_ARTIST') {
          message = `${artistNickname}님이 ${projectName} 계약에 서명했습니다.`;
        } else if (alarmType === 'CANCELLATION_REQUESTED_BY_ARTIST') {
          message = `${artistNickname}님이 ${projectName} 계약 취소를 요청했습니다.`;
        } else if (alarmType === 'NFT_MINTED') {
          message = `${projectName} 계약 NFT 발행이 완료되었습니다.`;
        }

        link = `/contract/${relatedId}`;
        break;
      }

      case 'INQUIRY_ANSWERED': {
        // 15. 문의 상세 조회
        const inquiry = await getInquiryDetail(relatedId);
        inquiryTitle = inquiry.title;
        message = `${inquiryTitle}에 답변이 작성되었습니다.`;
        link = `/inquiries/${relatedId}`;
        break;
      }

      default:
        message = '새로운 알림이 도착했습니다.';
        link = '/';
    }
  } catch (error) {
    console.error('알림 처리 중 오류:', error);
    message = '알림 정보를 불러올 수 없습니다.';
    link = '/';
  }

  return {
    id: notificationId,
    type: alarmType,
    isRead,
    createdAt: createdAtISO,
    relatedId,
    message,
    link,
    projectName,
    artistNickname,
    positionName,
    inquiryTitle,
  };
};