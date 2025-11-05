package com.s401.moas.chat.service;

import com.s401.moas.chat.controller.request.CreateChatroomRequest;
import com.s401.moas.chat.exception.ChatException;
import com.s401.moas.chat.repository.ChatMemberRepository;
import com.s401.moas.chat.repository.ChatMessageRepository;
import com.s401.moas.chat.repository.ChatroomRepository;
import com.s401.moas.chat.service.dto.CreateChatroomDto;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.domain.OAuthProvider;
import com.s401.moas.member.repository.MemberRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.AssertionsForClassTypes.assertThat;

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
}