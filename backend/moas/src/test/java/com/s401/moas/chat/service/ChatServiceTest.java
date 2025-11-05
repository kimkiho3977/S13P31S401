package com.s401.moas.chat.service;

import com.s401.moas.chat.controller.request.CreateChatroomRequest;
import com.s401.moas.chat.domain.ChatMember;
import com.s401.moas.chat.domain.ChatMessage;
import com.s401.moas.chat.exception.ChatException;
import com.s401.moas.chat.repository.ChatMemberRepository;
import com.s401.moas.chat.repository.ChatMessageRepository;
import com.s401.moas.chat.repository.ChatroomRepository;
import com.s401.moas.chat.service.dto.ChatroomListDto;
import com.s401.moas.chat.service.dto.CreateChatroomDto;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.domain.OAuthProvider;
import com.s401.moas.member.repository.MemberRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@Transactional
class ChatServiceTest {

    @Autowired
    private ChatService chatService;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private ChatroomRepository chatroomRepository;

    @Autowired
    private ChatMemberRepository chatMemberRepository;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    private Member member1;
    private Member member2;
    private Long projectId = 1L; // 하드코딩

    @BeforeEach
    void setUp() {
        // Member 생성
        member1 = Member.builder()
                .nickname("회원1")  // NOT NULL
                .provider(OAuthProvider.KAKAO)  // NOT NULL
                .providerId("provider_id_1")  // NOT NULL
                .build();
        memberRepository.save(member1);

        member2 = Member.builder()
                .nickname("회원2")
                .provider(OAuthProvider.GOOGLE)
                .providerId("provider_id_2")
                .build();
        memberRepository.save(member2);
    }

    @Test
    void 자기_자신과_채팅방_생성_불가() {
        // given
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member1.getId())  // 자기 자신
                .build();

        // when & then
        assertThatThrownBy(() -> chatService.createChatroom(member1.getId(), request))
                .isInstanceOf(ChatException.class);
    }

    @Test
    void 같은_프로젝트_같은_사용자_간_중복_채팅방_방지_양방향() {
        // given - A가 B에게 채팅방 생성
        CreateChatroomRequest requestAtoB = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();

        CreateChatroomDto firstChatroom = chatService.createChatroom(member1.getId(), requestAtoB);

        // when - B가 A에게 채팅방 생성 시도
        CreateChatroomRequest requestBtoA = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member1.getId())
                .build();

        CreateChatroomDto secondChatroom = chatService.createChatroom(member2.getId(), requestBtoA);

        // then - 같은 채팅방이 반환되어야 함
        assertThat(secondChatroom.getChatroomId()).isEqualTo(firstChatroom.getChatroomId());
        assertThat(secondChatroom.isNewRoom()).isFalse();
    }

    @Test
    void 차단당했고_퇴장한_상태면_채팅방_재입장_불가() {
        // given - A가 B에게 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();

        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // A가 채팅방 퇴장
        ChatMember member1ChatMember = chatMemberRepository
                .findByChatroomId(chatroom.getChatroomId()).stream()
                .filter(cm -> cm.getMemberId().equals(member1.getId()))
                .findFirst()
                .orElseThrow();
        member1ChatMember.leave();
        chatMemberRepository.save(member1ChatMember);

        // B가 A를 차단 (B의 ChatMember에 isBlocked 설정)
        ChatMember member2ChatMember = chatMemberRepository
                .findByChatroomId(chatroom.getChatroomId()).stream()
                .filter(cm -> cm.getMemberId().equals(member2.getId()))
                .findFirst()
                .orElseThrow();
        member2ChatMember.block();  // B가 A를 차단
        chatMemberRepository.save(member2ChatMember);

        // when & then - A가 다시 채팅방 생성 시도하면 차단 예외 발생
        assertThatThrownBy(() -> chatService.createChatroom(member1.getId(), request))
                .isInstanceOf(ChatException.class);
    }

    @Test
    void 차단당했지만_퇴장하지_않았으면_기존_채팅방_반환() {
        // given - A가 B에게 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();

        CreateChatroomDto firstChatroom = chatService.createChatroom(member1.getId(), request);

        // B가 A를 차단 (B의 ChatMember에 isBlocked 설정, A는 퇴장하지 않음)
        ChatMember member2ChatMember = chatMemberRepository
                .findByChatroomId(firstChatroom.getChatroomId()).stream()
                .filter(cm -> cm.getMemberId().equals(member2.getId()))
                .findFirst()
                .orElseThrow();
        member2ChatMember.block();  // B가 A를 차단
        chatMemberRepository.save(member2ChatMember);

        // when - A가 다시 채팅방 생성 시도
        CreateChatroomDto secondChatroom = chatService.createChatroom(member1.getId(), request);

        // then - 기존 채팅방이 반환됨
        assertThat(secondChatroom.getChatroomId()).isEqualTo(firstChatroom.getChatroomId());
        assertThat(secondChatroom.isNewRoom()).isFalse();
    }

    @Test
    void 채팅방_목록이_마지막_메시지_시간순으로_정렬됨() {
        // given - member1이 member2, member3과 각각 채팅방 생성
        Member member3 = Member.builder()
                .nickname("회원3")
                .provider(OAuthProvider.KAKAO)
                .providerId("provider_id_3")
                .build();
        memberRepository.save(member3);

        // 채팅방 1: member1 <-> member2
        CreateChatroomRequest request1 = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom1 = chatService.createChatroom(member1.getId(), request1);

        // 채팅방 2: member1 <-> member3
        CreateChatroomRequest request2 = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member3.getId())
                .build();
        CreateChatroomDto chatroom2 = chatService.createChatroom(member1.getId(), request2);

        // 채팅방 1의 member2 ChatMember 찾기
        ChatMember chatroom1Member2 = chatMemberRepository
                .findByChatroomId(chatroom1.getChatroomId()).stream()
                .filter(cm -> cm.getMemberId().equals(member2.getId()))
                .findFirst()
                .orElseThrow();

        // 채팅방 2의 member3 ChatMember 찾기
        ChatMember chatroom2Member3 = chatMemberRepository
                .findByChatroomId(chatroom2.getChatroomId()).stream()
                .filter(cm -> cm.getMemberId().equals(member3.getId()))
                .findFirst()
                .orElseThrow();

        // 채팅방 1에 오래된 메시지 생성
        ChatMessage oldMessage = ChatMessage.builder()
                .chatMemberId(chatroom1Member2.getId())
                .content("오래된 메시지")
                .build();
        chatMessageRepository.save(oldMessage);

        // 잠시 대기 (시간 차이를 위해)
        try {
            Thread.sleep(100);
        } catch (InterruptedException e) {
            e.printStackTrace();
        }

        // 채팅방 2에 최신 메시지 생성
        ChatMessage newMessage = ChatMessage.builder()
                .chatMemberId(chatroom2Member3.getId())
                .content("최신 메시지")
                .build();
        chatMessageRepository.save(newMessage);

        // when
        ChatroomListDto result = chatService.getChatroomList(member1.getId());

        // then - 최신 메시지가 있는 chatroom2가 먼저 나와야 함
        assertThat(result.getChatrooms()).hasSize(2);
        assertThat(result.getChatrooms().get(0).getChatroomId()).isEqualTo(chatroom2.getChatroomId());
        assertThat(result.getChatrooms().get(1).getChatroomId()).isEqualTo(chatroom1.getChatroomId());
    }

    @Test
    void 안읽은_메시지_개수_정확히_계산됨() {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();

        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // member2의 ChatMember 찾기
        ChatMember member2ChatMember = chatMemberRepository
                .findByChatroomId(chatroom.getChatroomId()).stream()
                .filter(cm -> cm.getMemberId().equals(member2.getId()))
                .findFirst()
                .orElseThrow();

        // 메시지 3개 생성
        ChatMessage message1 = ChatMessage.builder()
                .chatMemberId(member2ChatMember.getId())
                .content("메시지 1")
                .build();
        chatMessageRepository.save(message1);

        ChatMessage message2 = ChatMessage.builder()
                .chatMemberId(member2ChatMember.getId())
                .content("메시지 2")
                .build();
        chatMessageRepository.save(message2);

        ChatMessage message3 = ChatMessage.builder()
                .chatMemberId(member2ChatMember.getId())
                .content("메시지 3")
                .build();
        chatMessageRepository.save(message3);

        // member1이 message1까지 읽음
        ChatMember member1ChatMember = chatMemberRepository
                .findByChatroomId(chatroom.getChatroomId()).stream()
                .filter(cm -> cm.getMemberId().equals(member1.getId()))
                .findFirst()
                .orElseThrow();
        member1ChatMember.updateLastReadMessage(message1.getId());
        chatMemberRepository.save(member1ChatMember);

        // when
        ChatroomListDto result = chatService.getChatroomList(member1.getId());

        // then - 안 읽은 메시지는 2개 (message2, message3)
        assertThat(result.getChatrooms()).hasSize(1);
        assertThat(result.getChatrooms().get(0).getUnreadCount()).isEqualTo(2);
    }

    @Test
    void 빈_채팅방_목록_조회() {
        // given - member1은 어떤 채팅방에도 참여하지 않음

        // when
        ChatroomListDto result = chatService.getChatroomList(member1.getId());

        // then
        assertThat(result.getChatrooms()).isEmpty();
    }

    @Test
    void 퇴장한_채팅방은_목록에_표시되지_않음() {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();

        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // A가 채팅방 퇴장
        ChatMember member1ChatMember = chatMemberRepository
                .findByChatroomId(chatroom.getChatroomId()).stream()
                .filter(cm -> cm.getMemberId().equals(member1.getId()))
                .findFirst()
                .orElseThrow();
        member1ChatMember.leave();
        chatMemberRepository.save(member1ChatMember);

        // when - A의 채팅방 목록 조회
        ChatroomListDto result = chatService.getChatroomList(member1.getId());

        // then - 목록이 비어있어야 함
        assertThat(result.getChatrooms()).isEmpty();
    }
}