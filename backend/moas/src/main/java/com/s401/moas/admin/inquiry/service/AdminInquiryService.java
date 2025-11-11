package com.s401.moas.admin.inquiry.service;

import com.s401.moas.admin.auth.domain.Admin;
import com.s401.moas.admin.auth.repository.AdminRepository;
import com.s401.moas.admin.inquiry.domain.Inquiry;
import com.s401.moas.admin.inquiry.domain.InquiryComment;
import com.s401.moas.admin.inquiry.domain.InquiryCommentFile;
import com.s401.moas.admin.inquiry.domain.InquiryFile;
import com.s401.moas.admin.inquiry.domain.InquiryStatus;
import com.s401.moas.admin.inquiry.exception.InquiryException;
import com.s401.moas.admin.inquiry.repository.InquiryCommentFileRepository;
import com.s401.moas.admin.inquiry.repository.InquiryCommentRepository;
import com.s401.moas.admin.inquiry.repository.InquiryFileRepository;
import com.s401.moas.admin.inquiry.repository.InquiryRepository;
import com.s401.moas.admin.inquiry.service.dto.FileDto;
import com.s401.moas.admin.inquiry.service.dto.InquiryCommentDto;
import com.s401.moas.admin.inquiry.service.dto.InquiryDetailDto;
import com.s401.moas.admin.inquiry.service.dto.InquiryDto;
import com.s401.moas.global.service.S3Service;
import com.s401.moas.global.util.FileValidator;
import com.s401.moas.member.domain.Member;
import com.s401.moas.member.repository.MemberRepository;
import com.s401.moas.notification.domain.Notification;
import com.s401.moas.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminInquiryService {

    private final InquiryRepository inquiryRepository;
    private final InquiryFileRepository inquiryFileRepository;
    private final InquiryCommentRepository inquiryCommentRepository;
    private final InquiryCommentFileRepository inquiryCommentFileRepository;
    private final MemberRepository memberRepository;
    private final AdminRepository adminRepository;
    private final NotificationRepository notificationRepository;
    private final S3Service s3Service;

    @Value("${inquiry.file.max-files}")
    private int maxFiles;

    @Value("${inquiry.file.max-file-size}")
    private long maxFileSize;

    @Value("${inquiry.file.max-total-size}")
    private long maxTotalSize;

    /**
     * 전체 문의 목록 조회
     */
    public Page<InquiryDto> getAllInquiries(Pageable pageable) {
        Page<Inquiry> inquiries = inquiryRepository.findAllByOrderByCreatedAtDesc(pageable);

        return inquiries.map(inquiry -> {
            long commentCount = inquiryCommentRepository.countByInquiryIdAndDeletedAtIsNull(inquiry.getId());

            return InquiryDto.builder()
                    .inquiryId(inquiry.getId())
                    .memberId(inquiry.getMemberId())
                    .title(inquiry.getTitle())
                    .status(inquiry.getStatus())
                    .commentCount(commentCount)
                    .createdAt(inquiry.getCreatedAt())
                    .updatedAt(inquiry.getUpdatedAt())
                    .build();
        });
    }

    /**
     * 전체 문의 검색
     */
    public Page<InquiryDto> searchAllInquiries(String keyword, Pageable pageable) {
        Page<Inquiry> inquiries = inquiryRepository.searchByKeyword(keyword, pageable);

        return inquiries.map(inquiry -> {
            long commentCount = inquiryCommentRepository.countByInquiryIdAndDeletedAtIsNull(inquiry.getId());

            return InquiryDto.builder()
                    .inquiryId(inquiry.getId())
                    .memberId(inquiry.getMemberId())
                    .title(inquiry.getTitle())
                    .status(inquiry.getStatus())
                    .commentCount(commentCount)
                    .createdAt(inquiry.getCreatedAt())
                    .updatedAt(inquiry.getUpdatedAt())
                    .build();
        });
    }

    /**
     * 문의 상세 조회 (관리자는 모든 문의 조회 가능)
     */
    public InquiryDetailDto getInquiryDetail(Integer inquiryId) {
        Inquiry inquiry = inquiryRepository.findById(inquiryId)
                .orElseThrow(() -> InquiryException.inquiryNotFound());

        return buildInquiryDetailDto(inquiry);
    }

    /**
     * 댓글 작성 (관리자) - 알림 발송 포함
     */
    @Transactional
    public InquiryCommentDto createComment(Integer inquiryId, Integer adminId, String content, List<MultipartFile> files) {
        try {
            // 1. 문의 조회
            Inquiry inquiry = inquiryRepository.findById(inquiryId)
                    .orElseThrow(() -> InquiryException.inquiryNotFound());

            // 2. 파일 유효성 검증
            if (files != null && !files.isEmpty()) {
                FileValidator.validateFiles(files, maxFiles, maxFileSize, maxTotalSize);
            }

            // 3. 댓글 생성 (관리자이므로 adminId 설정)
            InquiryComment comment = InquiryComment.builder()
                    .inquiryId(inquiryId)
                    .adminId(adminId)
                    .content(content)
                    .createdAt(LocalDateTime.now())
                    .build();

            InquiryComment savedComment = inquiryCommentRepository.save(comment);

            // 4. 첨부파일 업로드
            List<InquiryCommentFile> savedFiles = null;
            if (files != null && !files.isEmpty()) {
                savedFiles = uploadCommentFiles(savedComment.getId(), files);
            }

            // 5. 문의 상태 업데이트 (PENDING -> ANSWERED)
            if (inquiry.getStatus() == InquiryStatus.PENDING) {
                updateInquiryStatus(inquiry, InquiryStatus.ANSWERED);
            }

            // 6. 알림 생성
            createNotification(inquiry.getMemberId(), inquiryId);

            // 7. 관리자 정보 조회
            Admin admin = adminRepository.findById(adminId)
                    .orElseThrow(() -> InquiryException.adminNotFound());

            // 8. DTO 변환
            FileDto fileDto = null;
            if (savedFiles != null && !savedFiles.isEmpty()) {
                InquiryCommentFile file = savedFiles.get(0);
                fileDto = FileDto.builder()
                        .fileId(file.getId())
                        .originalFileName(file.getOriginalFileName())
                        .storedFileUrl(file.getStoredFileUrl())
                        .fileType(file.getFileType())
                        .fileSize(file.getFileSize())
                        .build();
            }

            log.info("관리자 답변 작성 완료 - inquiryId: {}, adminId: {}", inquiryId, adminId);

            return InquiryCommentDto.builder()
                    .commentId(savedComment.getId())
                    .adminId(savedComment.getAdminId())
                    .adminName(admin.getName())
                    .content(savedComment.getContent())
                    .file(fileDto)
                    .createdAt(savedComment.getCreatedAt())
                    .build();

        } catch (IOException e) {
            log.error("댓글 작성 중 파일 업로드 실패", e);
            throw InquiryException.fileUploadFailed(e);
        }
    }

    /**
     * 댓글 첨부파일 업로드
     */
    private List<InquiryCommentFile> uploadCommentFiles(Long commentId, List<MultipartFile> files) throws IOException {
        return files.stream()
                .map(file -> {
                    try {
                        String fileUrl = s3Service.upload(file, "inquiry/comments");

                        InquiryCommentFile commentFile = InquiryCommentFile.builder()
                                .inquiryCommentId(commentId)
                                .storedFileUrl(fileUrl)
                                .originalFileName(file.getOriginalFilename())
                                .fileType(file.getContentType())
                                .fileSize((int) file.getSize())
                                .uploadedAt(LocalDateTime.now())
                                .build();

                        return inquiryCommentFileRepository.save(commentFile);
                    } catch (IOException e) {
                        throw new RuntimeException("파일 업로드 실패", e);
                    }
                })
                .collect(Collectors.toList());
    }

    /**
     * 문의 상태 업데이트
     */
    private void updateInquiryStatus(Inquiry inquiry, InquiryStatus newStatus) {
        Inquiry updatedInquiry = Inquiry.builder()
                .id(inquiry.getId())
                .memberId(inquiry.getMemberId())
                .title(inquiry.getTitle())
                .content(inquiry.getContent())
                .status(newStatus)
                .createdAt(inquiry.getCreatedAt())
                .updatedAt(LocalDateTime.now())
                .build();

        inquiryRepository.save(updatedInquiry);

        log.info("문의 상태 변경 - inquiryId: {}, status: {} -> {}", inquiry.getId(), inquiry.getStatus(), newStatus);
    }

    /**
     * 알림 생성
     */
    private void createNotification(Integer memberId, Integer inquiryId) {
        Notification notification = Notification.builder()
                .memberId(memberId)
                .relatedId(inquiryId.longValue())
                .alarmType("INQUIRY_ANSWERED")
                .build();

        notificationRepository.save(notification);

        log.info("문의 답변 알림 생성 - memberId: {}, inquiryId: {}", memberId, inquiryId);
    }

    /**
     * InquiryDetailDto 구성
     */
    private InquiryDetailDto buildInquiryDetailDto(Inquiry inquiry) {
        // 회원 정보 조회
        Member member = memberRepository.findById(inquiry.getMemberId())
                .orElseThrow(() -> InquiryException.memberNotFound());

        // 첨부파일 조회
        List<InquiryFile> files = inquiryFileRepository.findByInquiryId(inquiry.getId());
        List<FileDto> fileDtos = files.stream()
                .map(file -> FileDto.builder()
                        .fileId(file.getId())
                        .originalFileName(file.getOriginalFileName())
                        .storedFileUrl(file.getStoredFileUrl())
                        .fileType(file.getFileType())
                        .fileSize(file.getFileSize())
                        .build())
                .collect(Collectors.toList());

        // 댓글 조회
        List<InquiryComment> comments = inquiryCommentRepository.findByInquiryIdAndDeletedAtIsNullOrderByCreatedAtAsc(inquiry.getId());
        List<InquiryCommentDto> commentDtos = comments.stream()
                .map(this::buildCommentDto)
                .collect(Collectors.toList());

        return InquiryDetailDto.builder()
                .inquiryId(inquiry.getId())
                .memberId(inquiry.getMemberId())
                .memberNickname(member.getNickname())
                .title(inquiry.getTitle())
                .content(inquiry.getContent())
                .status(inquiry.getStatus())
                .files(fileDtos)
                .comments(commentDtos)
                .createdAt(inquiry.getCreatedAt())
                .updatedAt(inquiry.getUpdatedAt())
                .build();
    }

    /**
     * InquiryCommentDto 구성
     */
    private InquiryCommentDto buildCommentDto(InquiryComment comment) {
        String nickname = null;
        String adminName = null;
        Integer memberId = null;

        // 관리자 댓글인 경우
        if (comment.getAdminId() != null) {
            Admin admin = adminRepository.findById(comment.getAdminId())
                    .orElseThrow(() -> InquiryException.adminNotFound());
            adminName = admin.getName();
        } else {
            // 회원 댓글인 경우 (adminId가 NULL)
            // 문의 조회해서 작성자 정보 가져오기
            Inquiry inquiry = inquiryRepository.findById(comment.getInquiryId())
                    .orElseThrow(() -> InquiryException.inquiryNotFound());

            memberId = inquiry.getMemberId();
            Member member = memberRepository.findById(inquiry.getMemberId())
                    .orElseThrow(() -> InquiryException.memberNotFound());
            nickname = member.getNickname();
        }

        // 첨부파일 조회
        List<InquiryCommentFile> files = inquiryCommentFileRepository.findByInquiryCommentId(comment.getId());
        FileDto fileDto = null;
        if (!files.isEmpty()) {
            InquiryCommentFile file = files.get(0);
            fileDto = FileDto.builder()
                    .fileId(file.getId())
                    .originalFileName(file.getOriginalFileName())
                    .storedFileUrl(file.getStoredFileUrl())
                    .fileType(file.getFileType())
                    .fileSize(file.getFileSize())
                    .build();
        }

        return InquiryCommentDto.builder()
                .commentId(comment.getId())
                .memberId(memberId)
                .memberNickname(nickname)
                .adminId(comment.getAdminId())
                .adminName(adminName)
                .content(comment.getContent())
                .file(fileDto)
                .createdAt(comment.getCreatedAt())
                .updatedAt(comment.getUpdatedAt())
                .build();
    }
}