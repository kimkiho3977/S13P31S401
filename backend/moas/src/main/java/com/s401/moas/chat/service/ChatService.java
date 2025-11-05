package com.s401.moas.chat.service;

import com.s401.moas.chat.controller.request.CreateChatroomRequest;
import com.s401.moas.chat.controller.request.SendMessageRequest;
import com.s401.moas.chat.domain.ChatMember;
import com.s401.moas.chat.domain.Chatroom;
import com.s401.moas.chat.exception.ChatException;
import com.s401.moas.chat.repository.ChatMemberRepository;
import com.s401.moas.chat.repository.ChatMessageRepository;
import com.s401.moas.chat.repository.ChatroomRepository;
import com.s401.moas.chat.service.dto.*;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.s401.moas.chat.domain.ChatMessage;
import java.util.Comparator;
import java.util.Optional;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatroomRepository chatroomRepository;
    private final ChatMemberRepository chatMemberRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final MemberRepository memberRepository;
    // private final ProjectRepository projectRepository;
    // TODO: ProjectRepository 추가 필요

    @Transactional
    public CreateChatroomDto createChatroom(Integer myMemberId, CreateChatroomRequest request) {
        Long projectId = request.getProjectId();
        Integer otherMemberId = request.getOtherMemberId();

        log.info("채팅방 생성 요청: myMemberId={}, projectId={}, otherMemberId={}",
                myMemberId, projectId, otherMemberId);

        // 0. 자기 자신과 채팅 불가 검증
        if (myMemberId.equals(otherMemberId)) {
            log.warn("자기 자신과 채팅 시도: memberId={}", myMemberId);
            throw ChatException.cannotChatWithSelf();
        }

        // 1. 프로젝트 존재 여부 확인
        // TODO: Project project = projectRepository.findById(projectId)
        //       .orElseThrow(() -> ChatException.projectNotFound(projectId));

        // 2. 상대방 회원 존재 여부 확인
        Member otherMember = memberRepository.findById(otherMemberId)
                .orElseThrow(() -> ChatException.memberNotFound(otherMemberId));

        // 3. 기존 채팅방 존재 여부 확인
        Optional<Chatroom> existingChatroom = chatroomRepository
                .findByProjectIdAndTwoMembers(projectId, myMemberId, otherMemberId);

        if (existingChatroom.isPresent()) {
            // 기존 채팅방이 있는 경우
            Chatroom chatroom = existingChatroom.get();
            List<ChatMember> members = chatMemberRepository.findByChatroomId(chatroom.getId());

            ChatMember myChatMember = members.stream()
                    .filter(m -> m.getMemberId().equals(myMemberId))
                    .findFirst()
                    .orElseThrow();

            ChatMember otherChatMember = members.stream()
                    .filter(m -> m.getMemberId().equals(otherMemberId))
                    .findFirst()
                    .orElseThrow();

            // 내가 나간 상태라면 재입장 (이때만 차단 체크)
            if (myChatMember.getLeftAt() != null) {
                // 재입장 시에만 차단 체크
                if (otherChatMember.getIsBlocked() || myChatMember.getIsBlocked()) {
                    log.warn("차단된 상태에서 재입장 시도: chatroomId={}", chatroom.getId());
                    throw ChatException.chatBlocked();
                }

                log.info("채팅방 재입장: chatroomId={}, memberId={}", chatroom.getId(), myMemberId);
                myChatMember.rejoin();
                myChatMember.activate();  // isValid = true로 복구
                chatMemberRepository.save(myChatMember);
            }

            log.info("기존 채팅방 반환: chatroomId={}", chatroom.getId());

            return CreateChatroomDto.builder()
                    .chatroomId(chatroom.getId())
                    //.projectId(projectId)
                    // .projectTitle(project.getTitle())  // TODO
                    .projectId(1L)
                    .projectTitle("알파 프로젝트")  // 임시
                    .otherMemberId(otherMemberId)
                    .otherMemberName(otherMember.getNickname())
                    .otherMemberProfileUrl(otherMember.getProfileImageUrl())
                    .createdAt(chatroom.getCreatedAt())
                    .isNewRoom(false)  // 기존 방
                    .build();
        }

        // 4. 새 채팅방 생성
        Chatroom newChatroom = Chatroom.builder()
                .projectId(projectId.intValue())
                .build();
        chatroomRepository.save(newChatroom);

        // 5. 채팅 멤버 2명 생성
        ChatMember myChatMember = ChatMember.builder()
                .chatroomId(newChatroom.getId())
                .memberId(myMemberId)
                .isBlocked(false)
                .isValid(true)
                .build();
        chatMemberRepository.save(myChatMember);

        ChatMember otherChatMember = ChatMember.builder()
                .chatroomId(newChatroom.getId())
                .memberId(otherMemberId)
                .isBlocked(false)
                .isValid(true)
                .build();
        chatMemberRepository.save(otherChatMember);

        log.info("새 채팅방 생성 완료: chatroomId={}", newChatroom.getId());

        return CreateChatroomDto.builder()
                .chatroomId(newChatroom.getId())
                // .projectId(projectId)
                // .projectTitle(project.getTitle())  // TODO
                .projectId(1L)
                .projectTitle("알파 프로젝트")  // 임시
                .otherMemberId(otherMemberId)
                .otherMemberName(otherMember.getNickname())
                .otherMemberProfileUrl(otherMember.getProfileImageUrl())
                .createdAt(newChatroom.getCreatedAt())
                .isNewRoom(true)  // 새로운 방
                .build();
    }

    @Transactional(readOnly = true)
    public ChatroomListDto getChatroomList(Integer myMemberId) {
        log.info("채팅방 목록 조회: memberId={}", myMemberId);

        // 1. 내가 참여 중인 채팅방 목록 조회 (퇴장하지 않은 것만)
        List<ChatMember> myChatMembers = chatMemberRepository.findByMemberIdAndLeftAtIsNull(myMemberId);

        // 2. 각 채팅방 정보 조회 및 DTO 변환
        List<ChatroomListDto.ChatroomItemDto> chatroomItems = myChatMembers.stream()
                .map(myChatMember -> {
                    Long chatroomId = myChatMember.getChatroomId();

                    // 채팅방 정보
                    Chatroom chatroom = chatroomRepository.findById(chatroomId)
                            .orElseThrow(() -> ChatException.chatroomNotFound(chatroomId));

                    // 프로젝트 정보 (TODO: ProjectRepository 사용)
                    Long projectId = chatroom.getProjectId().longValue();
                    String projectTitle = "알파 프로젝트"; // 임시

                    // 상대방 정보 조회
                    ChatMember otherChatMember = chatMemberRepository.findByChatroomId(chatroomId).stream()
                            .filter(cm -> !cm.getMemberId().equals(myMemberId))
                            .findFirst()
                            .orElseThrow(() -> ChatException.chatMemberNotFound());

                    Member otherMember = memberRepository.findById(otherChatMember.getMemberId())
                            .orElseThrow(() -> ChatException.memberNotFound(otherChatMember.getMemberId()));

                    // 마지막 메시지 조회
                    Optional<ChatMessage> lastMessage = chatMessageRepository
                            .findFirstByChatroomId(chatroomId);

                    // 안 읽은 메시지 개수 계산
                    Integer unreadCount;
                    if (myChatMember.getLastReadMessageId() == null) {
                        unreadCount = chatMessageRepository.countByChatroomId(chatroomId);
                    } else {
                        unreadCount = chatMessageRepository.countByChatroomIdAndIdGreaterThan(
                                chatroomId, myChatMember.getLastReadMessageId());
                    }

                    // 내 지원 정보 조회 (TODO: ProjectApplicationRepository 사용)
                    String myApplicationStatus = null; // 임시
                    String myApplicationPosition = null; // 임시

                    return ChatroomListDto.ChatroomItemDto.builder()
                            .chatroomId(chatroomId)
                            .projectId(projectId)
                            .projectTitle(projectTitle)
                            .otherMemberId(otherChatMember.getMemberId())
                            .otherMemberName(otherMember.getNickname())
                            .otherMemberProfileUrl(otherMember.getProfileImageUrl())
                            .lastMessage(lastMessage.map(ChatMessage::getContent).orElse(null))
                            .lastMessageAt(lastMessage.map(ChatMessage::getCreatedAt).orElse(null))
                            .unreadCount(unreadCount)
                            .isBlockedByMe(myChatMember.getIsBlocked())
                            .myApplicationStatus(myApplicationStatus)
                            .myApplicationPosition(myApplicationPosition)
                            .build();
                })
                .sorted(Comparator.comparing(
                        ChatroomListDto.ChatroomItemDto::getLastMessageAt,
                        Comparator.nullsLast(Comparator.reverseOrder())
                ))
                .toList();

        return ChatroomListDto.builder()
                .chatrooms(chatroomItems)
                .build();
    }

    @Transactional
    public LeaveChatroomDto leaveChatroom(Integer myMemberId, Long chatroomId) {
        log.info("채팅방 나가기 요청: myMemberId={}, chatroomId={}", myMemberId, chatroomId);

        // 1. 채팅방 존재 여부 확인
        Chatroom chatroom = chatroomRepository.findById(chatroomId)
                .orElseThrow(() -> ChatException.chatroomNotFound(chatroomId));

        // 2. 내가 해당 채팅방의 멤버인지 확인
        ChatMember myChatMember = chatMemberRepository.findByChatroomId(chatroomId).stream()
                .filter(cm -> cm.getMemberId().equals(myMemberId))
                .findFirst()
                .orElseThrow(() -> ChatException.chatAccessDenied());

        // 3. 이미 나간 상태인지 확인
        if (myChatMember.getLeftAt() != null) {
            log.warn("이미 퇴장한 채팅방: chatroomId={}, memberId={}", chatroomId, myMemberId);
            throw ChatException.alreadyLeftChatroom();  // 변경!
        }

        // 4. 채팅방 나가기 처리
        myChatMember.leave();
        myChatMember.invalidate();
        chatMemberRepository.save(myChatMember);

        log.info("채팅방 나가기 완료: chatroomId={}, memberId={}, leftAt={}",
                chatroomId, myMemberId, myChatMember.getLeftAt());

        return LeaveChatroomDto.builder()
                .chatroomId(chatroomId)
                .leftAt(myChatMember.getLeftAt())
                .build();
    }

    @Transactional
    public BlockChatMemberDto blockChatMember(Integer myMemberId, Long chatroomId) {
        log.info("채팅 상대 차단 요청: myMemberId={}, chatroomId={}", myMemberId, chatroomId);

        // 1. 채팅방 존재 여부 확인
        Chatroom chatroom = chatroomRepository.findById(chatroomId)
                .orElseThrow(() -> ChatException.chatroomNotFound(chatroomId));

        // 2. 내가 해당 채팅방의 멤버인지 확인
        ChatMember myChatMember = chatMemberRepository.findByChatroomId(chatroomId).stream()
                .filter(cm -> cm.getMemberId().equals(myMemberId))
                .findFirst()
                .orElseThrow(() -> ChatException.chatAccessDenied());

        // 3. 이미 차단했는지 확인
        if (myChatMember.getIsBlocked()) {
            log.warn("이미 차단한 사용자: chatroomId={}, memberId={}", chatroomId, myMemberId);
            throw ChatException.alreadyBlocked();
        }

        // 4. 차단 처리
        myChatMember.block();
        chatMemberRepository.save(myChatMember);

        log.info("채팅 상대 차단 완료: chatroomId={}, memberId={}", chatroomId, myMemberId);

        return BlockChatMemberDto.builder()
                .chatroomId(chatroomId)
                .isBlocked(true)
                .build();
    }

    @Transactional
    public BlockChatMemberDto unblockChatMember(Integer myMemberId, Long chatroomId) {
        log.info("채팅 상대 차단 해제 요청: myMemberId={}, chatroomId={}", myMemberId, chatroomId);

        // 1. 채팅방 존재 여부 확인
        Chatroom chatroom = chatroomRepository.findById(chatroomId)
                .orElseThrow(() -> ChatException.chatroomNotFound(chatroomId));

        // 2. 내가 해당 채팅방의 멤버인지 확인
        ChatMember myChatMember = chatMemberRepository.findByChatroomId(chatroomId).stream()
                .filter(cm -> cm.getMemberId().equals(myMemberId))
                .findFirst()
                .orElseThrow(() -> ChatException.chatAccessDenied());

        // 3. 차단하지 않은 상태인지 확인
        if (!myChatMember.getIsBlocked()) {
            log.warn("차단되지 않은 사용자: chatroomId={}, memberId={}", chatroomId, myMemberId);
            throw ChatException.notBlocked();
        }

        // 4. 차단 해제 처리
        myChatMember.unblock();
        chatMemberRepository.save(myChatMember);

        log.info("채팅 상대 차단 해제 완료: chatroomId={}, memberId={}", chatroomId, myMemberId);

        return BlockChatMemberDto.builder()
                .chatroomId(chatroomId)
                .isBlocked(false)
                .build();
    }

    @Transactional
    public SendMessageDto sendMessage(Integer myMemberId, Long chatroomId, SendMessageRequest request) {
        log.info("메시지 전송 요청: myMemberId={}, chatroomId={}, contentLength={}, fileCount={}",
                myMemberId, chatroomId, request.getContent().length(),
                request.getFiles() != null ? request.getFiles().size() : 0);

        // 0. 메시지 내용 검증
        if (request.getContent() == null || request.getContent().isBlank()) {
            log.warn("빈 메시지 전송 시도: memberId={}, chatroomId={}", myMemberId, chatroomId);
            throw ChatException.emptyMessage();
        }

        if (request.getContent().length() > 500) {
            log.warn("메시지 길이 초과: memberId={}, chatroomId={}, length={}",
                    myMemberId, chatroomId, request.getContent().length());
            throw ChatException.messageTooLong();
        }

        // 1. 채팅방 존재 여부 확인
        Chatroom chatroom = chatroomRepository.findById(chatroomId)
                .orElseThrow(() -> ChatException.chatroomNotFound(chatroomId));

        // 2. 내가 해당 채팅방의 참여자인지 확인
        ChatMember myChatMember = chatMemberRepository.findByChatroomIdAndMemberId(chatroomId, myMemberId)
                .orElseThrow(() -> ChatException.chatAccessDenied());

        // 3. 퇴장한 상태인지 확인
        if (myChatMember.getLeftAt() != null) {
            log.warn("퇴장한 채팅방에 메시지 전송 시도: chatroomId={}, memberId={}", chatroomId, myMemberId);
            throw ChatException.chatAccessDenied();
        }

        // 4. 상대방 찾기
        ChatMember otherChatMember = chatMemberRepository.findByChatroomId(chatroomId).stream()
                .filter(cm -> !cm.getMemberId().equals(myMemberId))
                .findFirst()
                .orElseThrow(() -> ChatException.chatMemberNotFound());

        // 5. 차단 상태 확인 (양방향)
        if (myChatMember.getIsBlocked() || otherChatMember.getIsBlocked()) {
            log.warn("차단된 채팅방에 메시지 전송 시도: chatroomId={}, senderId={}, myBlocked={}, otherBlocked={}",
                    chatroomId, myMemberId, myChatMember.getIsBlocked(), otherChatMember.getIsBlocked());
            throw ChatException.chatBlocked();
        }

        // 6. 메시지 저장
        ChatMessage message = ChatMessage.builder()
                .chatMemberId(myChatMember.getId())
                .content(request.getContent())
                .build();
        chatMessageRepository.save(message);

        // 7. 파일 업로드 및 저장 (있는 경우)
        if (request.getFiles() != null && !request.getFiles().isEmpty()) {
            // TODO: 파일 업로드 로직 구현
            log.info("파일 업로드 예정: count={}", request.getFiles().size());
        }

        // 8. 채팅방의 마지막 메시지 업데이트
        chatroom.updateLastMessage(message.getId());
        chatroomRepository.save(chatroom);

        // 9. TODO: WebSocket으로 실시간 브로드캐스트

        log.info("메시지 전송 완료: messageId={}, chatroomId={}", message.getId(), chatroomId);

        return SendMessageDto.builder()
                .messageId(message.getId())
                .createdAt(message.getCreatedAt())
                .build();
    }
}