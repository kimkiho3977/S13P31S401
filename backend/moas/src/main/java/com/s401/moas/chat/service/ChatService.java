package com.s401.moas.chat.service;

import com.s401.moas.chat.controller.request.CreateChatroomRequest;
import com.s401.moas.chat.domain.ChatMember;
import com.s401.moas.chat.domain.Chatroom;
import com.s401.moas.chat.exception.ChatException;
import com.s401.moas.chat.repository.ChatMemberRepository;
import com.s401.moas.chat.repository.ChatroomRepository;
import com.s401.moas.chat.service.dto.CreateChatroomDto;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatroomRepository chatroomRepository;
    private final ChatMemberRepository chatMemberRepository;
    private final MemberRepository memberRepository;
    // private final ProjectRepository projectRepository;
    // TODO: ProjectRepository 추가 필요

    @Transactional
    public CreateChatroomDto createChatroom(Integer myMemberId, CreateChatroomRequest request) {
        Long projectId = request.getProjectId();
        Integer otherMemberId = request.getOtherMemberId();

        log.info("채팅방 생성 요청: myMemberId={}, projectId={}, otherMemberId={}",
                myMemberId, projectId, otherMemberId);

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

            // 상대방이 나를 차단했는지 확인
            if (otherChatMember.getIsBlocked()) {
                log.warn("채팅 거부됨: chatroomId={}, blockedBy={}", chatroom.getId(), otherMemberId);
                throw ChatException.chatBlocked();
            }

            // 내가 나간 상태라면 재입장
            if (myChatMember.getLeftAt() != null) {
                log.info("채팅방 재입장: chatroomId={}, memberId={}", chatroom.getId(), myMemberId);
                myChatMember.rejoin();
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
}