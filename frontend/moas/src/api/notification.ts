// src/api/notification.ts

import apiClient from './axios';

// 알림타입 15가지 (CANCELLATION_REJECTED 추가)
export type AlarmType =
  | 'APPLICATION_REJECTED'
  | 'CONTRACT_OFFERED'
  | 'CONTRACT_REOFFERED'
  | 'CONTRACT_WITHDRAWN'
  | 'PROJECT_COMPLETED'
  | 'CANCELLATION_REQUESTED_BY_LEADER'
  | 'CANCELLATION_APPROVED'
  | 'NEW_APPLICATION_RECEIVED'
  | 'CONTRACT_DECLINED'
  | 'CONTRACT_ACCEPTED_BY_ARTIST'
  | 'CANCELLATION_REQUESTED_BY_ARTIST'
  | 'NFT_MINTED'
  | 'INQUIRY_ANSWERED'
  | 'CANCELLATION_REJECTED';

// api 응답타입
export interface NotificationResponse {
  notifications: RawNotification[];
  timestamp: string; // ISO string으로 변경
}

export interface RawNotification {
  notificationId: number;
  alarmType: AlarmType | 'APPLICATION_CANCELED_BY_ARTIST';
  relatedId: number;
  isRead: boolean;
  createdAt: string; // ISO string으로 변경
}

// ===== 가공된 알림 데이터 타입 =====
export interface ProcessedNotification {
  id: number;
  type: AlarmType;
  isRead: boolean;
  createdAt: string;
  relatedId: number;
  message: string;
  link: string;
  projectName?: string;
  artistNickname?: string;
  positionName?: string;
  inquiryTitle?: string;
}

// ===== 추가 API 응답 타입 =====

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

export interface ProjectDetailResponse {
  projectId: number;
  title: string;
  summary: string;
  description: string;
  thumbnailUrl: string;
  isOnline: boolean;
  province: string | null;
  district: string | null;
  positions: Array<{
    projectPositionId: number;
    positionId: number;
    positionName: string;
    categoryId: number;
    categoryName: string;
    budget: number;
  }>;
  viewCount: number;
  applyDeadline: string;
  startAt: string;
  endAt: string;
  leader: {
    userId: number;
    nickname: string;
    profileImageUrl: string | null;
    reviewCount: number;
    averageRating: number;
  };
  createdAt: string;
  updatedAt: string;
  isClosed: boolean;
}

// ===== API 함수들 =====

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

export const markNotificationAsRead = async (notificationId: number): Promise<void> => {
  await apiClient.patch(`/notifications/${notificationId}/read`);
};

export const markAllNotificationsAsRead = async (): Promise<void> => {
  await apiClient.patch('/notifications/read-all');
};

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

export const getContractDetail = async (contractId: number): Promise<ContractDetailResponse> => {
  const response = await apiClient.get<ContractDetailResponse>(`/contracts/${contractId}`);
  return response.data;
};

export const getApplicationDetail = async (
  applicationId: number,
): Promise<ApplicationDetailResponse> => {
  const response = await apiClient.get<ApplicationDetailResponse>(
    `/applications/${applicationId}`,
  );
  return response.data;
};

export const getProjectDetail = async (projectId: number): Promise<ProjectDetailResponse> => {
  const response = await apiClient.get<ProjectDetailResponse>(`/projects/${projectId}`);
  return response.data;
};

export const getInquiryDetail = async (inquiryId: number): Promise<InquiryDetailResponse> => {
  const response = await apiClient.get<InquiryDetailResponse>(`/member/inquiries/${inquiryId}`);
  return response.data;
};

// ===== 유틸리티 함수 =====

export const truncateProjectName = (name: string): string => {
  if (name.length > 12) {
    return `[${name.substring(0, 12)}...]`;
  }
  return `[${name}]`;
};

export const processNotification = async (
  notification: RawNotification,
): Promise<ProcessedNotification | null> => {
  const { notificationId, alarmType, relatedId, isRead, createdAt } = notification;

  if (alarmType === 'APPLICATION_CANCELED_BY_ARTIST') {
    return null;
  }

  let message = '';
  let link = '';
  let projectName = '';
  let artistNickname = '';
  let positionName = '';
  let inquiryTitle = '';

  try {
    switch (alarmType) {
      case 'APPLICATION_REJECTED': {
        const myApps = await getMyApplications({ size: 50 });
        const app = myApps.applications.find((a) => a.applicationId === relatedId);
        if (app) {
          projectName = truncateProjectName(app.project.title);
          message = `${projectName} 지원이 거절되었습니다.`;
          link = '/artist-project-list';
        } else {
          return null;
        }
        break;
      }

      case 'CONTRACT_OFFERED':
      case 'CONTRACT_REOFFERED':
      case 'CONTRACT_WITHDRAWN':
      case 'PROJECT_COMPLETED':
      case 'CANCELLATION_REQUESTED_BY_LEADER':
      case 'CANCELLATION_APPROVED': {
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
          message = `{${leaderNickname}}님이 ${projectName} 계약 취소를 요청했습니다.`;
        } else if (alarmType === 'CANCELLATION_APPROVED') {
          message = `${projectName} 계약 취소가 관리자에 의해 승인되었습니다.`;
        }

        link = `/contract/${relatedId}`;
        break;
      }

      case 'NEW_APPLICATION_RECEIVED': {
        const project = await getProjectDetail(relatedId);
        projectName = truncateProjectName(project.title);
        message = `${projectName} 프로젝트에 새 지원자가 등록되었습니다.`;
        link = `/applicant-list?projectId=${relatedId}`;
        break;
      }

      case 'CONTRACT_DECLINED':
      case 'CONTRACT_ACCEPTED_BY_ARTIST':
      case 'CANCELLATION_REQUESTED_BY_ARTIST':
      case 'NFT_MINTED':
      case 'CANCELLATION_REJECTED': {
        const contract = await getContractDetail(relatedId);
        projectName = truncateProjectName(contract.project.title);
        artistNickname = contract.artist.nickname;
        positionName = `[${contract.project.positionName}]`;

        if (alarmType === 'CONTRACT_DECLINED') {
          message = `{${artistNickname}}님이 ${projectName} 계약을 거절했습니다.`;
        } else if (alarmType === 'CONTRACT_ACCEPTED_BY_ARTIST') {
          message = `{${artistNickname}}님이 ${projectName} 계약에 서명했습니다.`;
        } else if (alarmType === 'CANCELLATION_REQUESTED_BY_ARTIST') {
          message = `{${artistNickname}}님이 ${projectName} 계약 취소를 요청했습니다.`;
        } else if (alarmType === 'NFT_MINTED') {
          message = `${projectName} 계약 NFT 발행이 완료되었습니다.`;
        } else if (alarmType === 'CANCELLATION_REJECTED') {
          message = `${projectName} 계약 취소가 관리자에 의해 반려되었습니다.`;
        }

        link = `/contract/${relatedId}`;
        break;
      }

      case 'INQUIRY_ANSWERED': {
        const inquiry = await getInquiryDetail(relatedId);
        inquiryTitle = `[${inquiry.title}]`;
        message = `${inquiryTitle}에 답변이 작성되었습니다.`;
        link = `/inquiry/${relatedId}`;
        break;
      }

      default:
        return null;
    }
  } catch (error) {
    console.error('알림 처리 중 오류:', error);
    return null;
  }

  return {
    id: notificationId,
    type: alarmType as AlarmType,
    isRead,
    createdAt, // 이미 ISO string
    relatedId,
    message,
    link,
    projectName,
    artistNickname,
    positionName,
    inquiryTitle,
  };
};