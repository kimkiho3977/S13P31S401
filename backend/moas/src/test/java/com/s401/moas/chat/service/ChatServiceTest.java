package com.s401.moas.chat.service;

import com.s401.moas.chat.controller.request.CreateChatroomRequest;
import com.s401.moas.chat.controller.request.SendMessageRequest;
import com.s401.moas.chat.domain.ChatMember;
import com.s401.moas.chat.domain.ChatMessage;
import com.s401.moas.chat.domain.ChatMessageFile;
import com.s401.moas.chat.domain.Chatroom;
import com.s401.moas.chat.exception.ChatException;
import com.s401.moas.chat.repository.ChatMemberRepository;
import com.s401.moas.chat.repository.ChatMessageFileRepository;
import com.s401.moas.chat.repository.ChatMessageRepository;
import com.s401.moas.chat.repository.ChatroomRepository;
import com.s401.moas.chat.service.dto.ChatroomListDto;
import com.s401.moas.chat.service.dto.CreateChatroomDto;
import com.s401.moas.chat.service.dto.SendMessageDto;
import com.s401.moas.global.service.S3Service;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.domain.OAuthProvider;
import com.s401.moas.member.repository.MemberRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.when;

import org.mockito.Mockito;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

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

    @Autowired
    private ChatMessageFileRepository chatMessageFileRepository;

    @MockBean  // S3Service를 Mock으로 대체
    private S3Service s3Service;

    private Member member1;
    private Member member2;
    private Long projectId = 1L; // 하드코딩

    @BeforeEach
    void setUp() throws IOException {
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

        when(s3Service.upload(any(MultipartFile.class), anyString()))
                .thenReturn("https://mock-s3-url.com/chat/files/test-file.jpg");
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

    @Test
    void 존재하지_않는_채팅방에_메시지_전송_불가() {
        // given - 존재하지 않는 채팅방 ID
        Long nonExistentChatroomId = 99999L;
        SendMessageRequest request = new SendMessageRequest("테스트 메시지", null);

        // when & then
        assertThatThrownBy(() -> chatService.sendMessage(member1.getId(), nonExistentChatroomId, request))
                .isInstanceOf(ChatException.class);
    }

    @Test
    void 내가_참여자가_아닌_채팅방에_메시지_전송_불가() {
        // given - member1과 member2의 채팅방 생성
        CreateChatroomRequest createRequest = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), createRequest);

        // member3 생성
        Member member3 = Member.builder()
                .nickname("회원3")
                .provider(OAuthProvider.KAKAO)
                .providerId("provider_id_3")
                .build();
        memberRepository.save(member3);

        // when & then - member3가 해당 채팅방에 메시지 전송 시도
        SendMessageRequest messageRequest = new SendMessageRequest("테스트 메시지", null);
        assertThatThrownBy(() -> chatService.sendMessage(member3.getId(), chatroom.getChatroomId(), messageRequest))
                .isInstanceOf(ChatException.class);
    }

    @Test
    void 퇴장한_채팅방에_메시지_전송_불가() {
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

        // when & then - A가 메시지 전송 시도
        SendMessageRequest messageRequest = new SendMessageRequest("테스트 메시지", null);
        assertThatThrownBy(() -> chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), messageRequest))
                .isInstanceOf(ChatException.class);
    }

    @Test
    void 차단한_채팅방에_메시지_전송_불가() {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // A가 B를 차단
        ChatMember member1ChatMember = chatMemberRepository
                .findByChatroomId(chatroom.getChatroomId()).stream()
                .filter(cm -> cm.getMemberId().equals(member1.getId()))
                .findFirst()
                .orElseThrow();
        member1ChatMember.block();
        chatMemberRepository.save(member1ChatMember);

        // when & then - B가 메시지 전송 시도
        SendMessageRequest messageRequest = new SendMessageRequest("테스트 메시지", null);
        assertThatThrownBy(() -> chatService.sendMessage(member2.getId(), chatroom.getChatroomId(), messageRequest))
                .isInstanceOf(ChatException.class);
    }

    @Test
    void 양방향으로_서로_메시지_보내고_정확히_저장됨() {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // ChatMember 조회
        ChatMember member1ChatMember = chatMemberRepository
                .findByChatroomId(chatroom.getChatroomId()).stream()
                .filter(cm -> cm.getMemberId().equals(member1.getId()))
                .findFirst()
                .orElseThrow();

        ChatMember member2ChatMember = chatMemberRepository
                .findByChatroomId(chatroom.getChatroomId()).stream()
                .filter(cm -> cm.getMemberId().equals(member2.getId()))
                .findFirst()
                .orElseThrow();

        // when - A가 메시지 전송
        SendMessageRequest messageRequest1 = new SendMessageRequest("A의 메시지", null);
        SendMessageDto result1 = chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), messageRequest1);

        // B가 메시지 전송
        SendMessageRequest messageRequest2 = new SendMessageRequest("B의 메시지", null);
        SendMessageDto result2 = chatService.sendMessage(member2.getId(), chatroom.getChatroomId(), messageRequest2);

        // then - 두 메시지 모두 저장되었는지 확인
        ChatMessage savedMessage1 = chatMessageRepository.findById(result1.getMessageId()).orElseThrow();
        ChatMessage savedMessage2 = chatMessageRepository.findById(result2.getMessageId()).orElseThrow();

        assertThat(savedMessage1.getContent()).isEqualTo("A의 메시지");
        assertThat(savedMessage1.getChatMemberId()).isEqualTo(member1ChatMember.getId());

        assertThat(savedMessage2.getContent()).isEqualTo("B의 메시지");
        assertThat(savedMessage2.getChatMemberId()).isEqualTo(member2ChatMember.getId());
    }

    @Test
    void 메시지_전송_시_채팅방의_마지막_메시지_ID가_업데이트됨() {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // 초기 상태: lastMessageId는 null
        Chatroom initialChatroom = chatroomRepository.findById(chatroom.getChatroomId()).orElseThrow();
        assertThat(initialChatroom.getLastMessageId()).isNull();

        // when - A가 메시지 전송
        SendMessageRequest messageRequest = new SendMessageRequest("테스트 메시지", null);
        SendMessageDto result = chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), messageRequest);

        // then - 채팅방의 lastMessageId가 업데이트됨
        Chatroom updatedChatroom = chatroomRepository.findById(chatroom.getChatroomId()).orElseThrow();
        assertThat(updatedChatroom.getLastMessageId()).isEqualTo(result.getMessageId());
    }

    @Test
    void 메시지_전송_후_채팅방_목록_조회에서_마지막_메시지가_업데이트됨() {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // 초기 상태: 채팅방 목록 조회 시 마지막 메시지가 없음
        ChatroomListDto initialList = chatService.getChatroomList(member1.getId());
        assertThat(initialList.getChatrooms()).hasSize(1);
        assertThat(initialList.getChatrooms().get(0).getLastMessage()).isNull();
        assertThat(initialList.getChatrooms().get(0).getLastMessageAt()).isNull();

        // when - A가 메시지 전송
        SendMessageRequest messageRequest = new SendMessageRequest("안녕하세요, 첫 메시지입니다.", null);
        SendMessageDto sentMessage = chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), messageRequest);

        // then - 채팅방 목록 조회 시 마지막 메시지 정보가 업데이트됨
        ChatroomListDto updatedList = chatService.getChatroomList(member1.getId());
        assertThat(updatedList.getChatrooms()).hasSize(1);

        ChatroomListDto.ChatroomItemDto chatroomItem = updatedList.getChatrooms().get(0);
        assertThat(chatroomItem.getLastMessage()).isEqualTo("안녕하세요, 첫 메시지입니다.");
        assertThat(chatroomItem.getLastMessageAt()).isNotNull();
        assertThat(chatroomItem.getLastMessageAt()).isEqualTo(sentMessage.getCreatedAt());
    }

    @Test
    void 여러_메시지_전송_후_가장_최근_메시지가_채팅방_목록에_표시됨() {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // when - A가 메시지 3개 전송
        SendMessageRequest message1 = new SendMessageRequest("첫 번째 메시지", null);
        chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), message1);

        SendMessageRequest message2 = new SendMessageRequest("두 번째 메시지", null);
        chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), message2);

        SendMessageRequest message3 = new SendMessageRequest("세 번째 메시지", null);
        SendMessageDto lastMessage = chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), message3);

        // then - 채팅방 목록에 가장 최근 메시지(세 번째)만 표시됨
        ChatroomListDto list = chatService.getChatroomList(member1.getId());
        assertThat(list.getChatrooms()).hasSize(1);

        ChatroomListDto.ChatroomItemDto chatroomItem = list.getChatrooms().get(0);
        assertThat(chatroomItem.getLastMessage()).isEqualTo("세 번째 메시지");
        assertThat(chatroomItem.getLastMessageAt()).isEqualTo(lastMessage.getCreatedAt());
    }

    @Test
    void 여러_채팅방에서_메시지_전송_후_최신_메시지_순으로_정렬됨() {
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

        // when - 채팅방 1에 오래된 메시지 전송
        SendMessageRequest oldMessage = new SendMessageRequest("오래된 메시지", null);
        SendMessageDto oldMessageDto = chatService.sendMessage(member1.getId(), chatroom1.getChatroomId(), oldMessage);

        // 잠시 대기 (시간 차이를 위해)
        try {
            Thread.sleep(100);
        } catch (InterruptedException e) {
            e.printStackTrace();
        }

        // 채팅방 2에 최신 메시지 전송
        SendMessageRequest newMessage = new SendMessageRequest("최신 메시지", null);
        SendMessageDto newMessageDto = chatService.sendMessage(member1.getId(), chatroom2.getChatroomId(), newMessage);

        // then - 채팅방 목록이 최신 메시지 순으로 정렬됨
        ChatroomListDto list = chatService.getChatroomList(member1.getId());
        assertThat(list.getChatrooms()).hasSize(2);

        // 첫 번째는 chatroom2 (최신 메시지)
        ChatroomListDto.ChatroomItemDto firstItem = list.getChatrooms().get(0);
        assertThat(firstItem.getChatroomId()).isEqualTo(chatroom2.getChatroomId());
        assertThat(firstItem.getLastMessage()).isEqualTo("최신 메시지");
        assertThat(firstItem.getLastMessageAt()).isEqualTo(newMessageDto.getCreatedAt());

        // 두 번째는 chatroom1 (오래된 메시지)
        ChatroomListDto.ChatroomItemDto secondItem = list.getChatrooms().get(1);
        assertThat(secondItem.getChatroomId()).isEqualTo(chatroom1.getChatroomId());
        assertThat(secondItem.getLastMessage()).isEqualTo("오래된 메시지");
        assertThat(secondItem.getLastMessageAt()).isEqualTo(oldMessageDto.getCreatedAt());
    }

    @Test
    void 상대방이_메시지_전송_후_내_채팅방_목록에_반영됨() {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // when - B가 메시지 전송
        SendMessageRequest messageRequest = new SendMessageRequest("B가 보낸 메시지", null);
        SendMessageDto sentMessage = chatService.sendMessage(member2.getId(), chatroom.getChatroomId(), messageRequest);

        // then - A의 채팅방 목록에도 B의 메시지가 표시됨
        ChatroomListDto memberAList = chatService.getChatroomList(member1.getId());
        assertThat(memberAList.getChatrooms()).hasSize(1);
        assertThat(memberAList.getChatrooms().get(0).getLastMessage()).isEqualTo("B가 보낸 메시지");

        // B의 채팅방 목록에도 표시됨
        ChatroomListDto memberBList = chatService.getChatroomList(member2.getId());
        assertThat(memberBList.getChatrooms()).hasSize(1);
        assertThat(memberBList.getChatrooms().get(0).getLastMessage()).isEqualTo("B가 보낸 메시지");
    }

    @Test
    void 메시지_전송_후_안읽은_메시지_개수가_증가함() {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // 초기 상태: 안 읽은 메시지 0개
        ChatroomListDto initialList = chatService.getChatroomList(member1.getId());
        assertThat(initialList.getChatrooms().get(0).getUnreadCount()).isEqualTo(0);

        // when - B가 메시지 3개 전송
        chatService.sendMessage(member2.getId(), chatroom.getChatroomId(),
                new SendMessageRequest("메시지 1", null));
        chatService.sendMessage(member2.getId(), chatroom.getChatroomId(),
                new SendMessageRequest("메시지 2", null));
        chatService.sendMessage(member2.getId(), chatroom.getChatroomId(),
                new SendMessageRequest("메시지 3", null));

        // then - A의 채팅방 목록에서 안 읽은 메시지 3개로 표시됨
        ChatroomListDto updatedList = chatService.getChatroomList(member1.getId());
        assertThat(updatedList.getChatrooms().get(0).getUnreadCount()).isEqualTo(3);
    }

    @Test
    void 내용과_파일_모두_없으면_전송_불가() {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // when & then - 내용과 파일 모두 없이 전송 시도
        SendMessageRequest emptyRequest = new SendMessageRequest(null, null);
        assertThatThrownBy(() -> chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), emptyRequest))
                .isInstanceOf(ChatException.class);

        // 빈 문자열도 마찬가지
        SendMessageRequest blankRequest = new SendMessageRequest("", null);
        assertThatThrownBy(() -> chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), blankRequest))
                .isInstanceOf(ChatException.class);
    }

    @Test
    void 파일만_전송_시_자동_메시지_생성됨() throws IOException {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // Mock 파일 생성
        MockMultipartFile file1 = new MockMultipartFile(
                "files", "test1.jpg", "image/jpeg", "test content 1".getBytes());
        MockMultipartFile file2 = new MockMultipartFile(
                "files", "test2.jpg", "image/jpeg", "test content 2".getBytes());

        // when - 파일만 전송 (내용 없이)
        SendMessageRequest messageRequest = new SendMessageRequest(null, List.of(file1, file2));
        SendMessageDto result = chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), messageRequest);

        // then - 메시지가 자동 생성되어 저장됨
        ChatMessage savedMessage = chatMessageRepository.findById(result.getMessageId()).orElseThrow();
        assertThat(savedMessage.getContent()).isEqualTo("2개의 파일을 전송했습니다.");
        assertThat(result.getFileCount()).isEqualTo(2);

        // S3 업로드가 2번 호출되었는지 검증
        verify(s3Service, times(2)).upload(any(MultipartFile.class), eq("chat/files"));

        // ChatMessageFile이 2개 저장되었는지 확인
        List<ChatMessageFile> savedFiles = chatMessageFileRepository.findByMessageId(result.getMessageId());
        assertThat(savedFiles).hasSize(2);

        // 채팅방 목록에도 자동 생성된 메시지가 표시됨
        ChatroomListDto list = chatService.getChatroomList(member1.getId());
        assertThat(list.getChatrooms().get(0).getLastMessage()).isEqualTo("2개의 파일을 전송했습니다.");
    }

    @Test
    void 내용과_파일_모두_전송_가능() throws IOException {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // Mock 파일 생성
        MockMultipartFile file = new MockMultipartFile(
                "files", "test.jpg", "image/jpeg", "test content".getBytes());

        // when - 내용과 파일 모두 전송
        SendMessageRequest messageRequest = new SendMessageRequest("사진 보냅니다.", List.of(file));
        SendMessageDto result = chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), messageRequest);

        // then - 입력한 내용 그대로 저장됨
        ChatMessage savedMessage = chatMessageRepository.findById(result.getMessageId()).orElseThrow();
        assertThat(savedMessage.getContent()).isEqualTo("사진 보냅니다.");
        assertThat(result.getFileCount()).isEqualTo(1);

        // S3 업로드 검증
        verify(s3Service, times(1)).upload(any(MultipartFile.class), eq("chat/files"));
    }

    @Test
    void 파일_용량_경계값_테스트() throws IOException {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // 개별 파일 10MB - 성공
        byte[] tenMB = new byte[10 * 1024 * 1024];
        MockMultipartFile validFile = new MockMultipartFile("files", "valid.jpg", "image/jpeg", tenMB);
        SendMessageRequest validRequest = new SendMessageRequest("10MB 파일", List.of(validFile));
        assertThatCode(() -> chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), validRequest))
                .doesNotThrowAnyException();

        // 개별 파일 10MB + 1byte - 실패
        byte[] overTenMB = new byte[10 * 1024 * 1024 + 1];
        MockMultipartFile invalidFile = new MockMultipartFile("files", "invalid.jpg", "image/jpeg", overTenMB);
        SendMessageRequest invalidRequest = new SendMessageRequest("10MB 초과", List.of(invalidFile));
        assertThatThrownBy(() -> chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), invalidRequest))
                .isInstanceOf(ChatException.class);

        // 총 용량 100MB - 성공
        List<MultipartFile> maxFiles = new ArrayList<>();
        for (int i = 0; i < 10; i++) {
            maxFiles.add(new MockMultipartFile("files", "file" + i + ".jpg", "image/jpeg", tenMB));
        }
        SendMessageRequest maxRequest = new SendMessageRequest(null, maxFiles);
        assertThatCode(() -> chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), maxRequest))
                .doesNotThrowAnyException();

        // 총 용량 100MB + 1byte - 실패
        List<MultipartFile> overMaxFiles = new ArrayList<>(maxFiles);
        overMaxFiles.add(new MockMultipartFile("files", "extra.jpg", "image/jpeg", new byte[1]));
        SendMessageRequest overMaxRequest = new SendMessageRequest(null, overMaxFiles);
        assertThatThrownBy(() -> chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), overMaxRequest))
                .isInstanceOf(ChatException.class);

        // 파일 개수 10개 - 성공
        List<MultipartFile> tenFiles = new ArrayList<>();
        for (int i = 0; i < 10; i++) {
            tenFiles.add(new MockMultipartFile("files", "file" + i + ".jpg", "image/jpeg", "content".getBytes()));
        }
        SendMessageRequest tenFilesRequest = new SendMessageRequest(null, tenFiles);
        assertThatCode(() -> chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), tenFilesRequest))
                .doesNotThrowAnyException();

        // 파일 개수 11개 - 실패
        List<MultipartFile> elevenFiles = new ArrayList<>(tenFiles);
        elevenFiles.add(new MockMultipartFile("files", "extra.jpg", "image/jpeg", "content".getBytes()));
        SendMessageRequest elevenFilesRequest = new SendMessageRequest(null, elevenFiles);
        assertThatThrownBy(() -> chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), elevenFilesRequest))
                .isInstanceOf(ChatException.class);
    }

    @Test
    void 메시지_길이_경계값_테스트() throws IOException {
        // given - A가 B와 채팅방 생성
        CreateChatroomRequest request = CreateChatroomRequest.builder()
                .projectId(projectId)
                .otherMemberId(member2.getId())
                .build();
        CreateChatroomDto chatroom = chatService.createChatroom(member1.getId(), request);

        // 500자 - 성공
        String message500 = "a".repeat(500);
        SendMessageRequest validRequest = new SendMessageRequest(message500, null);
        SendMessageDto result = chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), validRequest);
        ChatMessage savedMessage = chatMessageRepository.findById(result.getMessageId()).orElseThrow();
        assertThat(savedMessage.getContent()).hasSize(500);

        // 501자 - 실패
        String message501 = "a".repeat(501);
        SendMessageRequest invalidRequest = new SendMessageRequest(message501, null);
        assertThatThrownBy(() -> chatService.sendMessage(member1.getId(), chatroom.getChatroomId(), invalidRequest))
                .isInstanceOf(ChatException.class);
    }
}