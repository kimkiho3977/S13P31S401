package com.s401.moas.chat.controller;

import com.s401.moas.chat.controller.request.CreateChatroomRequest;
import com.s401.moas.chat.controller.response.CreateChatroomResponse;
import com.s401.moas.chat.service.ChatService;
import com.s401.moas.chat.service.dto.CreateChatroomDto;
import com.s401.moas.global.security.SecurityUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.s401.moas.chat.controller.response.ChatroomListResponse;
import com.s401.moas.chat.service.dto.ChatroomListDto;
import org.springframework.web.bind.annotation.GetMapping;
/**
 * 채팅 관리 API 컨트롤러
 */
@Slf4j
@RestController
@RequestMapping("/api/chat/rooms")
@RequiredArgsConstructor
public class ChatController implements ChatControllerSpec {

    private final ChatService chatService;

    /**
     * 채팅방 생성
     * 프로젝트 내에서 특정 회원과의 1:1 채팅방을 생성합니다.
     * 이미 존재하는 경우 기존 채팅방을 반환합니다.
     *
     * @param request 채팅방 생성 요청 (projectId, otherMemberId)
     * @return 생성되거나 조회된 채팅방 정보
     */
    @PostMapping
    @Override
    public ResponseEntity<CreateChatroomResponse> createChatroom(
            @Valid @RequestBody CreateChatroomRequest request) {

        Integer myMemberId = SecurityUtil.getCurrentMemberId();

        log.info("채팅방 생성 API 호출: myMemberId={}, request={}", myMemberId, request);

        CreateChatroomDto dto = chatService.createChatroom(myMemberId, request);

        String message = dto.isNewRoom()
                ? "채팅방 생성을 성공했습니다."
                : "기존 채팅방을 불러왔습니다.";

        CreateChatroomResponse response = CreateChatroomResponse.from(dto, message);

        HttpStatus status = dto.isNewRoom() ? HttpStatus.CREATED : HttpStatus.OK;

        log.info("채팅방 생성 완료: chatroomId={}, isNew={}", dto.getChatroomId(), dto.isNewRoom());

        return ResponseEntity.status(status).body(response);
    }

    @GetMapping
    @Override
    public ResponseEntity<ChatroomListResponse> getChatroomList() {
        Integer memberId = SecurityUtil.getCurrentMemberId();

        log.info("채팅방 목록 조회 API 호출: memberId={}", memberId);

        ChatroomListDto dto = chatService.getChatroomList(memberId);
        ChatroomListResponse response = ChatroomListResponse.from(dto, "채팅방 목록 조회를 성공했습니다.");

        log.info("채팅방 목록 조회 완료: count={}", dto.getChatrooms().size());

        return ResponseEntity.ok(response);
    }
}