package com.s401.moas.admin.inquiry.controller;

import com.s401.moas.admin.inquiry.controller.response.InquiryDetailResponse;
import com.s401.moas.admin.inquiry.controller.response.InquiryListResponse;
import com.s401.moas.global.security.SecurityUtil;
import com.s401.moas.admin.inquiry.controller.request.CreateInquiryCommentRequest;
import com.s401.moas.admin.inquiry.controller.response.CreateInquiryCommentResponse;
import com.s401.moas.admin.inquiry.service.AdminInquiryService;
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
@RequestMapping("/api/admin/inquiries")
@RequiredArgsConstructor
@Tag(name = "Admin Inquiry", description = "관리자 문의 API")
public class AdminInquiryController {

    private final AdminInquiryService adminInquiryService;

    @GetMapping
    @Operation(summary = "전체 문의 목록 조회", description = "전체 문의 목록을 조회합니다.")
    public ResponseEntity<InquiryListResponse> getAllInquiries(
            @Parameter(description = "페이지 번호 (0부터 시작)", example = "0")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "페이지 크기", example = "10")
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);

        Page<InquiryDto> inquiries = adminInquiryService.getAllInquiries(pageable);

        return ResponseEntity.ok(InquiryListResponse.from(inquiries));
    }

    @GetMapping("/search")
    @Operation(summary = "전체 문의 검색", description = "제목 또는 내용에 키워드가 포함된 문의를 검색합니다.")
    public ResponseEntity<InquiryListResponse> searchAllInquiries(
            @Parameter(description = "검색 키워드", example = "결제")
            @RequestParam String keyword,
            @Parameter(description = "페이지 번호 (0부터 시작)", example = "0")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "페이지 크기", example = "10")
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);

        Page<InquiryDto> inquiries = adminInquiryService.searchAllInquiries(keyword, pageable);

        return ResponseEntity.ok(InquiryListResponse.from(inquiries));
    }

    @GetMapping("/{inquiryId}")
    @Operation(summary = "문의 상세 조회", description = "문의의 상세 정보와 댓글을 조회합니다.")
    public ResponseEntity<InquiryDetailResponse> getInquiryDetail(
            @Parameter(description = "문의 ID", example = "1")
            @PathVariable Integer inquiryId
    ) {
        InquiryDetailDto dto = adminInquiryService.getInquiryDetail(inquiryId);

        return ResponseEntity.ok(InquiryDetailResponse.from(dto));
    }

    @PostMapping(value = "/{inquiryId}/comments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "답변 작성", description = "문의에 답변을 작성합니다. 최대 10개의 파일(각 10MB, 총 100MB)을 첨부할 수 있습니다. 첫 답변 시 문의 상태가 ANSWERED로 변경되고 회원에게 알림이 발송됩니다.")
    public ResponseEntity<CreateInquiryCommentResponse> createComment(
            @Parameter(description = "문의 ID", example = "1")
            @PathVariable Integer inquiryId,
            @Valid @RequestPart("request") CreateInquiryCommentRequest request,
            @RequestPart(value = "files", required = false) List<MultipartFile> files
    ) {
        Integer adminId = SecurityUtil.getCurrentAdminId();

        InquiryCommentDto dto = adminInquiryService.createComment(
                inquiryId,
                adminId,
                request.getContent(),
                files
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(CreateInquiryCommentResponse.from(dto));
    }
}
