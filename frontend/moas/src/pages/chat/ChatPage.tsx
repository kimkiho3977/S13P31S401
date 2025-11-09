import React, { useState, useEffect, useRef } from 'react';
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

import apiClient from '@/api/axios';
import type {
  ChatMessagesResponse,
  ChatRoom,
  ChatRoomResponse,
  CreateChatRoomResponse,
  Message,
  StatusBadge,
} from '@/types/chat';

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

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper function to convert Java LocalDateTime array to Date string
  const parseJavaLocalDateTime = (dateArray: number[] | string): string => {
    if (typeof dateArray === 'string') return dateArray;
    if (!Array.isArray(dateArray)) return new Date().toISOString();

    // dateArray format: [year, month, day, hour, minute, second, nanosecond]
    const [year, month, day, hour = 0, minute = 0, second = 0, nano = 0] = dateArray;
    const date = new Date(year, month - 1, day, hour, minute, second, Math.floor(nano / 1000000));
    return date.toISOString();
  };

  // Initialize - load chat rooms or set up pending chat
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
        { params: { size: 20 } },
      );

      // Transform date arrays to ISO strings
      const messagesWithDates = response.data.data.messages.map((msg) => ({
        ...msg,
        createdAt: parseJavaLocalDateTime(msg.createdAt),
      }));

      setMessages(messagesWithDates.reverse());
      setCanSendMessage(response.data.data.canSendMessage);
    } catch (err: any) {
      console.error('Failed to load messages:', err);
      setError(err.response?.data?.message || '메시지를 불러올 수 없습니다.');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRoomSelect = (room: ChatRoom) => {
    setSelectedRoom(room);
    setPendingChat(null); // Clear pending chat
    if (isMobileView) {
      setShowRoomList(false);
    }
  };

  const handleBackToList = () => {
    setShowRoomList(true);
    setSelectedRoom(null);
    setPendingChat(null);
  };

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

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleViewProfile = () => {
    setShowMenu(false);
    if (selectedRoom) {
      navigate(`/profile/${selectedRoom.otherMemberId}`);
    }
  };

  // Create chat room and send first message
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

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return '오늘';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return '어제';
    } else {
      return date.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' });
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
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
    // This should return the actual logged-in user's ID from your auth context
    // For now, returning a placeholder
    return 100;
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
                  const isMyMessage = msg.senderId === getCurrentUserId();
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

                          <span className="text-xs text-gray-500 mt-1 mx-1">
                            {formatTime(msg.createdAt)}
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
