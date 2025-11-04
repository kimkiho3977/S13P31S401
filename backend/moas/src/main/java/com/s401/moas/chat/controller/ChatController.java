package com.s401.moas.chat.controller;

import com.s401.moas.chat.controller.request.CreateChatroomRequest;
import com.s401.moas.chat.controller.response.CreateChatroomResponse;
import com.s401.moas.chat.service.ChatService;
import com.s401.moas.chat.service.dto.CreateChatroomDto;
import com.s401.moas.global.security.SecurityUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/chat/rooms")
@Tag(name = "Chat", description = "채팅 관리 API")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @Operation(summary = "채팅방 생성", description = "프로젝트 내에서 특정 회원과의 1:1 채팅방을 생성합니다. 이미 존재하는 경우 기존 채팅방을 반환합니다.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "채팅방 생성 성공",
                    content = @Content(schema = @Schema(implementation = CreateChatroomResponse.class))),
            @ApiResponse(responseCode = "200", description = "기존 채팅방 반환",
                    content = @Content(schema = @Schema(implementation = CreateChatroomResponse.class))),
            @ApiResponse(responseCode = "400", description = "잘못된 요청",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "인증되지 않은 사용자",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "프로젝트 또는 회원을 찾을 수 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "상대방이 채팅을 거부함",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping
    public ResponseEntity<CreateChatroomResponse> createChatroom(
            @Valid @RequestBody CreateChatroomRequest request) {

        // TODO: Spring Security에서 인증된 사용자 ID 가져오기
        Integer myMemberId = SecurityUtil.getCurrentMemberId(); // 임시 사용자 ID

        log.info("채팅방 생성 API 호출: myMemberId={}, request={}", myMemberId, request);

        CreateChatroomDto dto = chatService.createChatroom(myMemberId, request);

        String message = dto.isNewRoom()
                ? "채팅방 생성을 성공했습니다."
                : "기존 채팅방을 불러왔습니다.";

        CreateChatroomResponse response = CreateChatroomResponse.from(dto, message);

        HttpStatus status = dto.isNewRoom() ? HttpStatus.CREATED : HttpStatus.OK;

        return ResponseEntity.status(status).body(response);
    }
}