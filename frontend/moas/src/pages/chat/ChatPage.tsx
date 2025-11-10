import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Send,
  Paperclip,
  X,
  MoreVertical,
  ArrowLeft,
  FileText,
  Download,
  User,
  Loader2,
} from 'lucide-react';
// import { EventSourcePolyfill } from 'event-source-polyfill';

import apiClient from '@/api/axios';
import type {
  ChatMessagesResponse,
  ChatRoom,
  ChatRoomResponse,
  CreateChatRoomResponse,
  Message,
  StatusBadge,
} from '@/types/chat';
import { useAuth } from '@/hooks/useAuth';
import { formatTime } from '@/lib/timeUtils';
import { formatDate, parseJavaLocalDateTime } from '@/lib/dateUtils';
import { formatFileSize } from '@/lib/fileUtils';
import { tokenManager } from '@/lib/token';

// New type for pending chat info
interface PendingChatInfo {
  projectId: number;
  otherMemberId: number;
  projectTitle?: string;
  otherMemberName?: string;
  otherMemberProfileUrl?: string;
}

const ChatPage: React.FC = () => {
  const navigate = useNavigate();
  const { projectId, otherMemberId, projectTitle, otherMemberName, otherMemberProfileUrl } =
    useLocation().state || {};

  const { getUserInfoFromStorage } = useAuth();
  const userInfo = getUserInfoFromStorage();
  const userId = userInfo?.memberId;

  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [showMenu, setShowMenu] = useState<boolean>(false);
  const [isMobileView, setIsMobileView] = useState<boolean>(false);
  const [showRoomList, setShowRoomList] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [sending, setSending] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [canSendMessage, setCanSendMessage] = useState<boolean>(true);

  // New state for pending chat (not yet created)
  const [pendingChat, setPendingChat] = useState<PendingChatInfo | null>(null);

  // const [sseController, setSseController] = useState<AbortController | null>(null);
  const [isSSEConnected, setIsSSEConnected] = useState(true);
  const sseControllerRef = useRef<AbortController | null>(null);
  const selectedRoomRef = useRef<ChatRoom | null>(null);

  // Update ref when selectedRoom changes
  useEffect(() => {
    selectedRoomRef.current = selectedRoom;
  }, [selectedRoom]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 초기 데이터 로드
  useEffect(() => {
    const initializeChat = async () => {
      if (projectId && otherMemberId) {
        // Set up pending chat info instead of creating room
        setPendingChat({
          projectId: parseInt(projectId),
          otherMemberId: parseInt(otherMemberId),
          projectTitle: projectTitle || '프로젝트',
          otherMemberName: otherMemberName || '사용자',
          otherMemberProfileUrl: otherMemberProfileUrl,
        });

        // Hide room list on mobile when starting new chat
        if (window.innerWidth < 768) {
          setShowRoomList(false);
        }
      }

      // Always load existing chat rooms
      await loadChatRooms();
    };

    initializeChat();
  }, []);

  // 채팅 방 선택 시 메시지 불러오기
  useEffect(() => {
    if (selectedRoom) {
      setPendingChat(null); // Clear pending chat when actual room is selected
      loadMessages(selectedRoom.chatroomId);
    }
  }, [selectedRoom]);

  // 메시지 변경 시 스크롤 맨 아래로 이동
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // 화면 사이즈 관련
  useEffect(() => {
    const checkMobile = () => {
      setIsMobileView(window.innerWidth < 768);
      setShowRoomList(window.innerWidth >= 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // const connectSSE = useCallback(() => {
  //   const token = apiClient.defaults.headers.common['Authorization'];

  //   if (!token) {
  //     console.error('No authorization token found');
  //     return;
  //   }

  //   console.log('SSE 연결 시도 중...');

  //   const eventSource = new EventSourcePolyfill('https://k13s401.p.ssafy.io/api/stream', {
  //     headers: { Authorization: token as string },
  //     withCredentials: true,
  //   });

  //   eventSource.onopen = () => {
  //     console.log('✅ SSE 연결 성공!');
  //     setIsSSEConnected(true);
  //   };

  //   eventSource.onerror = (err) => {
  //     console.error('❌ SSE 에러:', err);
  //     eventSource.close();
  //     setIsSSEConnected(false);
  //   };

  //   eventSource.addEventListener('chat_message', (event: any) => {
  //     try {
  //       const parsed = JSON.parse(event.data);
  //       console.log('✅ SSE 메시지 수신:', parsed);

  //       loadChatRooms();

  //       if (selectedRoom && selectedRoom.chatroomId === parsed.roomId) {
  //         loadMessages(parsed.roomId);
  //       }
  //     } catch (e) {
  //       console.error('SSE 데이터 파싱 실패:', e);
  //     }
  //   });

  //   setSseController({
  //     abort: () => eventSource.close(),
  //   } as unknown as AbortController);
  // }, [selectedRoom]);

  // // SSE 연결
  // const connectSSE = useCallback(async () => {
  //   const controller = new AbortController();
  //   setSseController(controller);

  //   try {
  //     const token = apiClient.defaults.headers.common['Authorization'];

  //     if (!token) {
  //       console.error('No authorization token found');
  //       return;
  //     }

  //     console.log('SSE 연결 시도 중...');

  //     const response = await fetch('https://k13s401.p.ssafy.io/api/stream', {
  //       method: 'GET',
  //       headers: {
  //         Authorization: token as string,
  //         Accept: 'text/event-stream',
  //         'Cache-Control': 'no-cache',
  //       },
  //       credentials: 'include',
  //       signal: controller.signal,
  //     });

  //     if (!response.ok) {
  //       throw new Error(`SSE 연결 실패: ${response.status}`);
  //     }

  //     console.log('SSE 연결 성공!');
  //     setIsSSEConnected(true);

  //     const reader = response.body?.getReader();
  //     const decoder = new TextDecoder();

  //     if (!reader) {
  //       throw new Error('ReadableStream을 사용할 수 없습니다');
  //     }

  //     let buffer = '';

  //     while (true) {
  //       const { done, value } = await reader.read();

  //       if (done) {
  //         console.log('SSE 스트림 종료');
  //         setIsSSEConnected(false);
  //         break;
  //       }

  //       buffer += decoder.decode(value, { stream: true });

  //       const events = buffer.split('\n\n');
  //       buffer = events.pop() || '';

  //       for (const event of events) {
  //         if (!event.trim()) continue;

  //         const lines = event.split('\n');
  //         let eventType = '';
  //         let eventData = '';

  //         for (const line of lines) {
  //           if (line.startsWith('event:')) {
  //             eventType = line.substring(6).trim();
  //           } else if (line.startsWith('data:')) {
  //             eventData = line.substring(5).trim();
  //           }
  //         }

  //         if (eventData) {
  //           if (eventData === 'connected') {
  //             console.log('✅ SSE 초기 연결 확인');
  //           } else if (eventType === 'chat_message') {
  //             try {
  //               const parsed = JSON.parse(eventData);
  //               console.log('✅ 채팅 메시지 SSE:', parsed);

  //               // 채팅방 목록 업데이트
  //               loadChatRooms();

  //               // 현재 선택된 방이면 메시지도 업데이트
  //               if (selectedRoom && selectedRoom.chatroomId === parsed.roomId) {
  //                 loadMessages(parsed.roomId);
  //               }
  //             } catch (error) {
  //               console.error('채팅 메시지 파싱 실패:', error);
  //             }
  //           }
  //         }
  //       }
  //     }
  //   } catch (error) {
  //     if (error instanceof Error) {
  //       if (error.name === 'AbortError') {
  //         console.log('SSE 연결이 사용자에 의해 중단되었습니다');
  //       } else {
  //         console.error('SSE 연결 에러:', error);
  //       }
  //     }
  //     setIsSSEConnected(false);
  //   }
  // }, [selectedRoom]);

  // SSE 연결 해제
  const disconnectSSE = useCallback(() => {
    if (sseControllerRef.current) {
      sseControllerRef.current.abort();
      sseControllerRef.current = null;
      setIsSSEConnected(true);
      console.log('SSE 연결 해제');
    }
  }, []);

  // // SSE 연결 해제
  // const disconnectSSE = useCallback(() => {
  //   if (sseController) {
  //     sseController.abort();
  //     setSseController(null);
  //     setIsSSEConnected(false);
  //     console.log('SSE 연결 해제');
  //   }
  // }, [sseController]);

  // SSE 연결
  const connectSSE = useCallback(async () => {
    console.log('connectSSE LINE 1');
    // Disconnect existing connection if any
    disconnectSSE();

    const controller = new AbortController();
    sseControllerRef.current = controller;

    try {
      // const token = apiClient.defaults.headers.common['Authorization'];
      const token = tokenManager.getAccessToken();

      if (!token) {
        console.error('No authorization token found');
        return;
      }

      console.log('SSE 연결 시도 중...');

      const response = await fetch('https://k13s401.p.ssafy.io/api/stream', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream',
          // 'Cache-Control': 'no-cache',
        },
        credentials: 'include',
        signal: controller.signal,
      });

      console.log('connectSSE response: ', JSON.stringify(response, null, 2));

      if (!response.ok) {
        throw new Error(`SSE 연결 실패: ${response.status}`);
      }

      console.log('SSE 연결 성공!');
      setIsSSEConnected(true);

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('ReadableStream을 사용할 수 없습니다');
      }

      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          console.log('SSE 스트림 종료');
          setIsSSEConnected(false);
          break;
        }

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const event of events) {
          if (!event.trim()) continue;

          const lines = event.split('\n');
          let eventType = '';
          let eventData = '';

          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventType = line.substring(6).trim();
            } else if (line.startsWith('data:')) {
              eventData = line.substring(5).trim();
            }
          }

          if (eventData) {
            if (eventData === 'connected') {
              console.log('✅ SSE 초기 연결 확인');
            } else if (eventType === 'chat_message') {
              try {
                const parsed = JSON.parse(eventData);
                console.log('✅ 채팅 메시지 SSE:', parsed);

                // 채팅방 목록 업데이트
                loadChatRooms();

                // Use ref to check current selected room
                if (
                  selectedRoomRef.current &&
                  selectedRoomRef.current.chatroomId === parsed.roomId
                ) {
                  loadMessages(parsed.roomId);
                }
              } catch (error) {
                console.error('채팅 메시지 파싱 실패:', error);
              }
            }
          }
        }
      }
    } catch (error) {
      console.log('ERROR LOL');
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          console.log('SSE 연결이 사용자에 의해 중단되었습니다');
        } else {
          console.error('SSE 연결 에러:', error);
        }
      }
      setIsSSEConnected(true);
    }
  }, [disconnectSSE]); // Only depends on disconnectSSE

  // 초기 데이터 로드
  useEffect(() => {
    const initializeChat = async () => {
      if (projectId && otherMemberId) {
        setPendingChat({
          projectId: parseInt(projectId),
          otherMemberId: parseInt(otherMemberId),
          projectTitle: projectTitle || '프로젝트',
          otherMemberName: otherMemberName || '사용자',
          otherMemberProfileUrl: otherMemberProfileUrl,
        });

        if (window.innerWidth < 768) {
          setShowRoomList(false);
        }
      }

      await loadChatRooms();

      // SSE 연결 시작
      connectSSE();
    };

    initializeChat();

    // Cleanup on unmount
    return () => {
      disconnectSSE();
    };
  }, []);

  // 채팅 방 목록 불러오기
  const loadChatRooms = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get<ChatRoomResponse>('/chat/rooms');

      // Transform date arrays to ISO strings
      const roomsWithDates = response.data.data.map((room) => ({
        ...room,
        lastMessageAt: room.lastMessageAt ? parseJavaLocalDateTime(room.lastMessageAt) : null,
      }));

      // console.log('loadChatRooms response.data: ', JSON.stringify(response.data, null, 2));

      setChatRooms(roomsWithDates);
    } catch (err: any) {
      console.error('Failed to load chat rooms:', err);
      setError(err.response?.data?.message || '채팅방 목록을 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 채팅 방 메시지 불러오기
  const loadMessages = async (chatroomId: number) => {
    try {
      const response = await apiClient.get<ChatMessagesResponse>(
        `/chat/rooms/${chatroomId}/messages`,
        { params: { /*lastMessageId: 414,*/ size: 20 } },
      );

      const { messages: rawMessages, otherLastReadMessageId } = response.data.data;

      // Transform date arrays to ISO strings
      const messagesWithDates = rawMessages.map((msg) => ({
        ...msg,
        createdAt: parseJavaLocalDateTime(msg.createdAt),
        isRead: msg.messageId <= otherLastReadMessageId, // Mark as read if other user has read it
      }));

      // console.log('loadMessages response.data: ', JSON.stringify(response.data, null, 2));

      setMessages(messagesWithDates.reverse());
      setCanSendMessage(response.data.data.canSendMessage);
    } catch (err: any) {
      console.error('Failed to load messages:', err);
      setError(err.response?.data?.message || '메시지를 불러올 수 없습니다.');
    }
  };

  // 스크롤 맨 아래로 이동
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 채팅 방 선택 핸들러
  const handleRoomSelect = (room: ChatRoom) => {
    setSelectedRoom(room);
    setPendingChat(null); // Clear pending chat
    if (isMobileView) {
      setShowRoomList(false);
    }
  };

  // 뒤로 가기 핸들러
  const handleBackToList = () => {
    setShowRoomList(true);
    setSelectedRoom(null);
    setPendingChat(null);
  };

  // 파일 선택 핸들러
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const totalSize = files.reduce((acc, file) => acc + file.size, 0);

    if (totalSize > 100 * 1024 * 1024) {
      alert('파일 용량이 100MB를 초과합니다.');
      return;
    }

    if (files.length > 10) {
      alert('최대 10개의 파일만 첨부할 수 있습니다.');
      return;
    }

    setSelectedFiles(files);
  };

  // 파일 제거 핸들러
  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // 프로필 보기 핸들러
  const handleViewProfile = () => {
    setShowMenu(false);
    if (selectedRoom) {
      navigate(`/profile/${selectedRoom.otherMemberId}`);
    }
  };

  // 새 채팅방 생성 후 메시지 전송
  const createRoomAndSendMessage = async (content: string, files: File[]) => {
    if (!pendingChat) return;

    try {
      setSending(true);

      // First, create the chat room
      const createResponse = await apiClient.post<CreateChatRoomResponse>('/chat/rooms', {
        projectId: pendingChat.projectId,
        otherMemberId: pendingChat.otherMemberId,
      });

      const newRoomId = createResponse.data.data.chatroomId;

      // Prepare form data for the message
      const formData = new FormData();
      if (content.trim()) {
        formData.append('content', content);
      }
      files.forEach((file) => {
        formData.append('files', file);
      });

      // Send the message to the newly created room
      await apiClient.post(`/chat/rooms/${newRoomId}/messages`, formData);

      // Reload chat rooms to get the new room
      await loadChatRooms();

      // Find and select the newly created room
      const response = await apiClient.get<ChatRoomResponse>('/chat/rooms');
      const roomsWithDates = response.data.data.map((room) => ({
        ...room,
        lastMessageAt: room.lastMessageAt ? parseJavaLocalDateTime(room.lastMessageAt) : null,
      }));
      const newRoom = roomsWithDates.find((room) => room.chatroomId === newRoomId);

      if (newRoom) {
        setSelectedRoom(newRoom);
        setPendingChat(null);
        await loadMessages(newRoomId);
      }

      setInputMessage('');
      setSelectedFiles([]);
    } catch (err: any) {
      console.error('Failed to create room and send message:', err);
      alert(err.response?.data?.message || '메시지를 전송할 수 없습니다.');
    } finally {
      setSending(false);
    }
  };

  // 메시지 전송 핸들러
  const handleSendMessage = async () => {
    if (!inputMessage.trim() && selectedFiles.length === 0) return;

    // If this is a pending chat (not yet created), create room first
    if (pendingChat) {
      await createRoomAndSendMessage(inputMessage, selectedFiles);
      return;
    }

    // Otherwise, send message to existing room
    if (!selectedRoom) return;

    if (!canSendMessage) {
      alert('메시지를 보낼 수 없습니다.');
      return;
    }

    try {
      setSending(true);

      const formData = new FormData();

      if (inputMessage.trim()) {
        formData.append('content', inputMessage);
      }

      selectedFiles.forEach((file) => {
        formData.append('files', file);
      });

      await apiClient.post(`/chat/rooms/${selectedRoom.chatroomId}/messages`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Reload messages after sending
      await loadMessages(selectedRoom.chatroomId);

      setInputMessage('');
      setSelectedFiles([]);
    } catch (err: any) {
      console.error('Failed to send message:', err);
      alert(err.response?.data?.message || '메시지를 전송할 수 없습니다.');
    } finally {
      setSending(false);
    }
  };

  // 사용자 차단 핸들러
  const handleBlockUser = async () => {
    if (!selectedRoom) return;

    try {
      await apiClient.patch(`/chat/rooms/${selectedRoom.chatroomId}/block`);
      setShowMenu(false);

      // Update room in list
      setChatRooms((prev) =>
        prev.map((room) =>
          room.chatroomId === selectedRoom.chatroomId ? { ...room, isBlockedByMe: true } : room,
        ),
      );

      if (selectedRoom) {
        setSelectedRoom({ ...selectedRoom, isBlockedByMe: true });
      }

      alert('차단되었습니다.');
    } catch (err: any) {
      console.error('Failed to block user:', err);
      alert(err.response?.data?.message || '차단할 수 없습니다.');
    }
  };

  // 차단 해제 핸들러
  const handleUnblockUser = async () => {
    if (!selectedRoom) return;

    try {
      await apiClient.patch(`/chat/rooms/${selectedRoom.chatroomId}/unblock`);
      setShowMenu(false);

      // Update room in list
      setChatRooms((prev) =>
        prev.map((room) =>
          room.chatroomId === selectedRoom.chatroomId ? { ...room, isBlockedByMe: false } : room,
        ),
      );

      if (selectedRoom) {
        setSelectedRoom({ ...selectedRoom, isBlockedByMe: false });
      }

      alert('차단이 해제되었습니다.');
    } catch (err: any) {
      console.error('Failed to unblock user:', err);
      alert(err.response?.data?.message || '차단 해제할 수 없습니다.');
    }
  };

  // 방 나가기 핸들러
  const handleLeaveRoom = async () => {
    if (!selectedRoom) return;

    if (!confirm('채팅방을 나가시겠습니까?')) return;

    try {
      await apiClient.delete(`/chat/rooms/${selectedRoom.chatroomId}`);
      setShowMenu(false);

      // Remove room from list
      setChatRooms((prev) => prev.filter((room) => room.chatroomId !== selectedRoom.chatroomId));
      setSelectedRoom(null);
      setShowRoomList(true);

      alert('채팅방을 나갔습니다.');
    } catch (err: any) {
      console.error('Failed to leave room:', err);
      alert(err.response?.data?.message || '채팅방을 나갈 수 없습니다.');
    }
  };

  const getStatusBadge = (
    status: 'OFFERED' | 'PENDING' | 'REJECTED' | null,
  ): StatusBadge | null => {
    const badges: Record<string, StatusBadge> = {
      OFFERED: { text: '오퍼 받음', color: 'bg-green-100 text-green-700' },
      PENDING: { text: '대기중', color: 'bg-yellow-100 text-yellow-700' },
      REJECTED: { text: '거절됨', color: 'bg-red-100 text-red-700' },
    };
    return status ? badges[status] : null;
  };

  const getCurrentUserId = (): number => {
    return userId || 0;
  };

  // Determine what to show in the chat area
  const displayInfo = pendingChat || selectedRoom;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error && chatRooms.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={loadChatRooms}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            다시 시도
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Chat Room List */}
      <div
        className={`${showRoomList ? 'flex' : 'hidden'} md:flex flex-col w-full md:w-80 bg-white border-r border-gray-200`}
      >
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">채팅</h1>
        </div>

        <div className="flex-1 overflow-y-auto">
          {chatRooms.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <User className="w-16 h-16 text-gray-300 mb-4" />
              <p className="text-gray-600">채팅방이 없습니다</p>
              <p className="text-sm text-gray-500 mt-2">프로젝트에서 채팅을 시작해보세요</p>
            </div>
          ) : (
            chatRooms.map((room) => {
              const badge = getStatusBadge(room.myApplicationStatus);
              return (
                <div
                  key={room.chatroomId}
                  onClick={() => handleRoomSelect(room)}
                  className={`p-4 border-b border-gray-100 cursor-pointer transition-colors hover:bg-gray-50 ${
                    selectedRoom?.chatroomId === room.chatroomId ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="relative flex-shrink-0">
                      <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden shrink-0">
                        {room.otherMemberProfileUrl ? (
                          <img
                            src={room.otherMemberProfileUrl}
                            alt={room.otherMemberName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-white text-xl font-semibold">
                            {room.otherMemberName?.charAt(0) || '?'}
                          </span>
                        )}
                      </div>
                      {room.unreadCount > 0 && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                          <span className="text-xs text-white font-bold">{room.unreadCount}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-gray-900 truncate">
                          {room.otherMemberName}
                        </h3>
                        {room.lastMessageAt && (
                          <span className="text-xs text-gray-500">
                            {formatTime(room.lastMessageAt)}
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-gray-600 mb-1 truncate">{room.projectTitle}</p>

                      {badge && room.myApplicationPosition && (
                        <span
                          className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full mb-1 ${badge.color}`}
                        >
                          {badge.text} · {room.myApplicationPosition}
                        </span>
                      )}

                      {room.lastMessage && (
                        <p className="text-sm text-gray-500 truncate">{room.lastMessage}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Messages Area */}
      <div
        className={`${!showRoomList || !isMobileView ? 'flex' : 'hidden'} md:flex flex-col flex-1`}
      >
        {displayInfo ? (
          <>
            {/* Chat Header */}
            <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200">
              <div className="flex items-center gap-3">
                {isMobileView && (
                  <button onClick={handleBackToList} className="p-2 hover:bg-gray-100 rounded-lg">
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                )}
                <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden">
                  {pendingChat?.otherMemberProfileUrl || selectedRoom?.otherMemberProfileUrl ? (
                    <img
                      src={
                        pendingChat?.otherMemberProfileUrl || selectedRoom?.otherMemberProfileUrl
                      }
                      alt={pendingChat?.otherMemberName || selectedRoom?.otherMemberName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white text-lg font-semibold">
                      {(pendingChat?.otherMemberName || selectedRoom?.otherMemberName)?.charAt(0) ||
                        '?'}
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900">
                    {pendingChat?.otherMemberName || selectedRoom?.otherMemberName}
                  </h2>
                  <p className="text-sm text-gray-600">
                    {pendingChat?.projectTitle || selectedRoom?.projectTitle}
                  </p>
                  <div className="flex items-center gap-2 ml-auto mr-4">
                    <div
                      className={`w-2 h-2 rounded-full ${isSSEConnected ? 'bg-green-500' : 'bg-red-500'}`}
                    />
                    <span className="text-xs text-gray-500">
                      {isSSEConnected ? '실시간 연결됨' : '연결 안됨'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Only show menu for existing rooms, not pending chats */}
              {selectedRoom && (
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-2 hover:bg-gray-100 rounded-lg relative"
                >
                  <MoreVertical className="w-5 h-5" />
                  {showMenu && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                      <button
                        onClick={handleViewProfile}
                        className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm"
                      >
                        프로필 보기
                      </button>
                      <button
                        onClick={selectedRoom.isBlockedByMe ? handleUnblockUser : handleBlockUser}
                        className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm"
                      >
                        {selectedRoom.isBlockedByMe ? '차단 해제' : '차단하기'}
                      </button>
                      <button
                        onClick={handleLeaveRoom}
                        className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm text-red-600"
                      >
                        채팅방 나가기
                      </button>
                    </div>
                  )}
                </button>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-500">
                    {pendingChat ? '메시지를 보내서 채팅을 시작해보세요' : '메시지를 시작해보세요'}
                  </p>
                </div>
              ) : (
                messages.map((msg, idx) => {
                  // const isMyMessage = msg.senderId === getCurrentUserId();
                  const tempUserId = userInfo?.role === 'ARTIST' ? 3 : 2;
                  const isMyMessage = msg.senderId === tempUserId;

                  const showDate =
                    idx === 0 ||
                    formatDate(messages[idx - 1].createdAt) !== formatDate(msg.createdAt);

                  return (
                    <div key={msg.messageId}>
                      {showDate && (
                        <div className="flex justify-center my-4">
                          <span className="px-3 py-1 bg-gray-200 rounded-full text-xs text-gray-600">
                            {formatDate(msg.createdAt)}
                          </span>
                        </div>
                      )}

                      <div
                        className={`flex items-end gap-2 ${isMyMessage ? 'flex-row-reverse' : ''}`}
                      >
                        {!isMyMessage && (
                          <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden flex-shrink-0">
                            {msg.senderProfileUrl ? (
                              <img
                                src={msg.senderProfileUrl}
                                alt={msg.senderName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-white text-sm font-semibold">
                                {msg.senderName?.charAt(0) || '?'}
                              </span>
                            )}
                          </div>
                        )}

                        <div
                          className={`flex flex-col ${isMyMessage ? 'items-end' : 'items-start'} max-w-[70%]`}
                        >
                          {!isMyMessage && (
                            <span className="text-xs text-gray-600 mb-1 ml-1">
                              {msg.senderName}
                            </span>
                          )}

                          {msg.content && (
                            <div
                              className={`px-4 py-2 rounded-2xl ${
                                isMyMessage ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-900'
                              }`}
                            >
                              <p className="text-sm whitespace-pre-wrap break-words">
                                {msg.content}
                              </p>
                            </div>
                          )}

                          {msg.files && msg.files.length > 0 && (
                            <div className="space-y-2 mt-1">
                              {msg.files.map((file) => (
                                <div
                                  key={file.fileId}
                                  className={`rounded-lg overflow-hidden ${
                                    isMyMessage ? 'bg-blue-100' : 'bg-gray-200'
                                  }`}
                                >
                                  {file.fileType.startsWith('image/') ? (
                                    <img
                                      src={file.fileUrl}
                                      alt={file.originalFileName}
                                      className="max-w-full h-auto cursor-pointer hover:opacity-90"
                                    />
                                  ) : (
                                    <div className="p-3 flex items-center gap-3">
                                      <FileText className="w-8 h-8 text-gray-600" />
                                      <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">
                                          {file.originalFileName}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                          {formatFileSize(file.fileSize)}
                                        </p>
                                      </div>
                                      <a
                                        href={file.fileUrl}
                                        download={file.originalFileName}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                      >
                                        <Download className="w-5 h-5 text-gray-600 cursor-pointer hover:text-gray-900" />
                                      </a>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          <span className="text-xs text-gray-500 mt-1 mx-1 flex items-center gap-1">
                            {formatTime(msg.createdAt)}
                            {isMyMessage && !msg.isRead && (
                              <span className="text-xs font-semibold text-yellow-600">1</span>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 bg-white border-t border-gray-200">
              {!canSendMessage && selectedRoom && (
                <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">메시지를 보낼 수 없습니다.</p>
                </div>
              )}

              {selectedFiles.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {selectedFiles.map((file, idx) => (
                    <div key={idx} className="relative group">
                      <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
                        <FileText className="w-4 h-4 text-gray-600" />
                        <span className="text-sm text-gray-700 max-w-[150px] truncate">
                          {file.name}
                        </span>
                        <button
                          onClick={() => handleRemoveFile(idx)}
                          className="p-0.5 hover:bg-gray-200 rounded"
                        >
                          <X className="w-4 h-4 text-gray-600" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-end gap-2">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  multiple
                  className="hidden"
                  accept="image/*,.pdf,.doc,.docx,.zip"
                />

                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={selectedRoom ? !canSendMessage : false}
                  className="p-3 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Paperclip className="w-5 h-5 text-gray-600" />
                </button>

                <div className="flex-1 relative">
                  <textarea
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    disabled={selectedRoom ? !canSendMessage : false}
                    placeholder="메시지를 입력하세요..."
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                    rows={1}
                    style={{ maxHeight: '120px' }}
                  />
                  <span className="absolute bottom-2 right-2 text-xs text-gray-400">
                    {inputMessage.length}/500
                  </span>
                </div>

                <button
                  onClick={handleSendMessage}
                  disabled={
                    (!inputMessage.trim() && selectedFiles.length === 0) ||
                    (selectedRoom && !canSendMessage) ||
                    sending
                  }
                  className="p-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex-shrink-0"
                >
                  {sending ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>

              <p className="text-xs text-gray-500 mt-2">
                Shift + Enter로 줄바꿈 • 최대 10개 파일, 100MB까지 첨부 가능
              </p>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">채팅방을 선택해주세요</h3>
              <p className="text-gray-600">왼쪽 목록에서 채팅방을 선택하여 대화를 시작하세요</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
