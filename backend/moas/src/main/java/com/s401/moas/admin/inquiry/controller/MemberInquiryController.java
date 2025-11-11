package com.s401.moas.admin.inquiry.controller;

import com.s401.moas.admin.inquiry.controller.request.CreateInquiryCommentRequest;
import com.s401.moas.admin.inquiry.controller.request.CreateInquiryRequest;
import com.s401.moas.global.security.SecurityUtil;
import com.s401.moas.admin.inquiry.controller.response.CloseInquiryResponse;
import com.s401.moas.admin.inquiry.controller.response.CreateInquiryCommentResponse;
import com.s401.moas.admin.inquiry.controller.response.CreateInquiryResponse;
import com.s401.moas.admin.inquiry.controller.response.InquiryDetailResponse;
import com.s401.moas.admin.inquiry.controller.response.InquiryListResponse;
import com.s401.moas.admin.inquiry.service.MemberInquiryService;
import com.s401.moas.admin.inquiry.service.dto.InquiryCommentDto;
import com.s401.moas.admin.inquiry.service.dto.InquiryDetailDto;
import com.s401.moas.admin.inquiry.service.dto.InquiryDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/member/inquiries")
@RequiredArgsConstructor
@Tag(name = "Member Inquiry", description = "회원 문의 API")
public class MemberInquiryController {

    private final MemberInquiryService memberInquiryService;

    @PostMapping
    @Operation(summary = "문의 작성", description = "새로운 문의를 작성합니다. 최대 10개의 파일(각 10MB, 총 100MB)을 첨부할 수 있습니다.")
    public ResponseEntity<CreateInquiryResponse> createInquiry(
            @Valid @ModelAttribute("request") CreateInquiryRequest request,
            @RequestPart(value = "files", required = false) List<MultipartFile> files
    ) {
        Integer memberId = SecurityUtil.getCurrentMemberId();

        InquiryDto dto = memberInquiryService.createInquiry(
                memberId,
                request.getTitle(),
                request.getContent(),
                files
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(CreateInquiryResponse.from(dto));
    }

    @GetMapping
    @Operation(summary = "내 문의 목록 조회", description = "내가 작성한 문의 목록을 조회합니다.")
    public ResponseEntity<InquiryListResponse> getMyInquiries(
            @Parameter(description = "페이지 번호 (0부터 시작)", example = "0")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "페이지 크기", example = "10")
            @RequestParam(defaultValue = "10") int size
    ) {
        Integer memberId = SecurityUtil.getCurrentMemberId();
        Pageable pageable = PageRequest.of(page, size);

        Page<InquiryDto> inquiries = memberInquiryService.getMyInquiries(memberId, pageable);

        return ResponseEntity.ok(InquiryListResponse.from(inquiries));
    }

    @GetMapping("/search")
    @Operation(summary = "내 문의 검색", description = "제목 또는 내용에 키워드가 포함된 내 문의를 검색합니다.")
    public ResponseEntity<InquiryListResponse> searchMyInquiries(
            @Parameter(description = "검색 키워드", example = "결제")
            @RequestParam String keyword,
            @Parameter(description = "페이지 번호 (0부터 시작)", example = "0")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "페이지 크기", example = "10")
            @RequestParam(defaultValue = "10") int size
    ) {
        Integer memberId = SecurityUtil.getCurrentMemberId();
        Pageable pageable = PageRequest.of(page, size);

        Page<InquiryDto> inquiries = memberInquiryService.searchMyInquiries(memberId, keyword, pageable);

        return ResponseEntity.ok(InquiryListResponse.from(inquiries));
    }

    @GetMapping("/{inquiryId}")
    @Operation(summary = "문의 상세 조회", description = "문의의 상세 정보와 댓글을 조회합니다. (본인 문의만 조회 가능)")
    public ResponseEntity<InquiryDetailResponse> getInquiryDetail(
            @Parameter(description = "문의 ID", example = "1")
            @PathVariable Integer inquiryId
    ) {
        Integer memberId = SecurityUtil.getCurrentMemberId();

        InquiryDetailDto dto = memberInquiryService.getInquiryDetail(inquiryId, memberId);

        return ResponseEntity.ok(InquiryDetailResponse.from(dto));
    }

    @PostMapping(value = "/{inquiryId}/comments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "댓글 작성", description = "문의에 댓글을 작성합니다. 최대 10개의 파일(각 10MB, 총 100MB)을 첨부할 수 있습니다.")
    public ResponseEntity<CreateInquiryCommentResponse> createComment(
            @Parameter(description = "문의 ID", example = "1")
            @PathVariable Integer inquiryId,
            @Valid @RequestPart("request") CreateInquiryCommentRequest request,
            @RequestPart(value = "files", required = false) List<MultipartFile> files
    ) {
        Integer memberId = SecurityUtil.getCurrentMemberId();

        InquiryCommentDto dto = memberInquiryService.createComment(
                inquiryId,
                memberId,
                request.getContent(),
                files
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(CreateInquiryCommentResponse.from(dto));
    }

    @PatchMapping("/{inquiryId}/close")
    @Operation(summary = "문의 종료", description = "문의를 종료(CLOSED) 상태로 변경합니다.")
    public ResponseEntity<CloseInquiryResponse> closeInquiry(
            @Parameter(description = "문의 ID", example = "1")
            @PathVariable Integer inquiryId
    ) {
        Integer memberId = SecurityUtil.getCurrentMemberId();

        memberInquiryService.closeInquiry(inquiryId, memberId);

        return ResponseEntity.ok(CloseInquiryResponse.of(inquiryId));
    }
}
