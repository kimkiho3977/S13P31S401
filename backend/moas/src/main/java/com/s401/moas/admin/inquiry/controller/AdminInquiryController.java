package com.s401.moas.admin.inquiry.controller;

import com.s401.moas.admin.inquiry.controller.request.CreateInquiryCommentRequest;
import com.s401.moas.admin.inquiry.controller.response.CreateInquiryCommentResponse;
import com.s401.moas.admin.inquiry.controller.response.InquiryDetailResponse;
import com.s401.moas.admin.inquiry.controller.response.InquiryListResponse;
import com.s401.moas.admin.inquiry.service.AdminInquiryService;
import com.s401.moas.admin.inquiry.service.dto.InquiryCommentDto;
import com.s401.moas.admin.inquiry.service.dto.InquiryDetailDto;
import com.s401.moas.admin.inquiry.service.dto.InquiryDto;
import com.s401.moas.global.security.SecurityUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/admin/api/inquiries")
@RequiredArgsConstructor
public class AdminInquiryController implements AdminInquiryControllerSpec {

    private final AdminInquiryService adminInquiryService;

    @Override
    @GetMapping
    public ResponseEntity<InquiryListResponse> getAllInquiries(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        log.info("전체 문의 목록 조회 요청 - page: {}, size: {}", page, size);

        Pageable pageable = PageRequest.of(page, size);

        Page<InquiryDto> inquiries = adminInquiryService.getAllInquiries(pageable);

        return ResponseEntity.ok(InquiryListResponse.from(inquiries));
    }

    @Override
    @GetMapping("/search")
    public ResponseEntity<InquiryListResponse> searchAllInquiries(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        log.info("전체 문의 검색 요청 - keyword: {}, page: {}, size: {}", keyword, page, size);

        Pageable pageable = PageRequest.of(page, size);

        Page<InquiryDto> inquiries = adminInquiryService.searchAllInquiries(keyword, pageable);

        return ResponseEntity.ok(InquiryListResponse.from(inquiries));
    }

    @Override
    @GetMapping("/{inquiryId}")
    public ResponseEntity<InquiryDetailResponse> getInquiryDetail(
            @PathVariable Integer inquiryId) {
        log.info("문의 상세 조회 요청 (관리자) - inquiryId: {}", inquiryId);

        InquiryDetailDto dto = adminInquiryService.getInquiryDetail(inquiryId);

        return ResponseEntity.ok(InquiryDetailResponse.from(dto));
    }

    @Override
    @PostMapping("/{inquiryId}/comments")
    public ResponseEntity<CreateInquiryCommentResponse> createComment(
            @PathVariable Integer inquiryId,
            @Valid @ModelAttribute CreateInquiryCommentRequest request) {
        log.info("답변 작성 요청 (관리자) - inquiryId: {}", inquiryId);

        Integer adminId = SecurityUtil.getCurrentAdminId();

        InquiryCommentDto dto = adminInquiryService.createComment(
                inquiryId,
                adminId,
                request.getContent(),
                request.getFiles()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(CreateInquiryCommentResponse.from(dto));
    }
}