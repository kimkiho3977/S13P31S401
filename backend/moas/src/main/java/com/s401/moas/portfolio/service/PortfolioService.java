package com.s401.moas.portfolio.service;

import com.s401.moas.portfolio.controller.request.CreatePortfolioRequest;
import com.s401.moas.portfolio.service.dto.PortfolioDto;
import com.s401.moas.portfolio.domain.Portfolio;
import com.s401.moas.portfolio.domain.PortfolioFile;
import com.s401.moas.portfolio.domain.PortfolioImage;
import com.s401.moas.global.exception.FileSizeLimitExceededException;
import com.s401.moas.global.exception.InvalidFileFormatException;
import com.s401.moas.portfolio.exception.PortfolioServerException;
import com.s401.moas.portfolio.repository.PortfolioFileRepository;
import com.s401.moas.portfolio.repository.PortfolioImageRepository;
import com.s401.moas.portfolio.repository.PortfolioRepository;
import com.s401.moas.global.service.ImageService;
import com.s401.moas.global.service.ImageService.ImageUploadResult;
import com.s401.moas.global.service.S3Service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PortfolioService {

    private final PortfolioRepository portfolioRepository;
    private final PortfolioImageRepository portfolioImageRepository;
    private final PortfolioFileRepository portfolioFileRepository;
    private final ImageService imageService;
    private final S3Service s3Service;

    @Value("${portfolio.file.max-images}")
    private int maxImages;

    @Value("${portfolio.file.max-image-size}")
    private long maxImageSize;

    @Value("${portfolio.file.max-total-file-size}")
    private long maxTotalFileSize;

    @Value("${portfolio.file.allowed-image-types}")
    private String allowedImageTypes;

    /**
     * 포트폴리오 생성
     */
    @Transactional
    public PortfolioDto createPortfolio(CreatePortfolioRequest request, Integer memberId) {
        // 1. 유효성 검증
        validateRequest(request);

        try {
            // 2. 포트폴리오 엔티티 생성 및 저장
            Portfolio portfolio = Portfolio.builder()
                    .memberId(memberId)
                    .positionId(request.getPositionId())
                    .title(request.getTitle())
                    .description(request.getDescription())
                    .createdAt(LocalDateTime.now())
                    .build();

            Portfolio savedPortfolio = portfolioRepository.save(portfolio);

            // 3. 썸네일 업로드
            String thumbnailUrl = uploadThumbnail(request.getThumbnailImage());
            savedPortfolio = Portfolio.builder()
                    .id(savedPortfolio.getId())
                    .memberId(savedPortfolio.getMemberId())
                    .positionId(savedPortfolio.getPositionId())
                    .title(savedPortfolio.getTitle())
                    .description(savedPortfolio.getDescription())
                    .thumbnailImageUrl(thumbnailUrl)
                    .createdAt(savedPortfolio.getCreatedAt())
                    .build();
            portfolioRepository.save(savedPortfolio);

            // 4. 이미지들 업로드 (있는 경우)
            int imageCount = 0;
            if (request.getImages() != null && !request.getImages().isEmpty()) {
                imageCount = uploadImages(savedPortfolio.getId(), request.getImages());
            }

            // 5. 첨부파일들 업로드 (있는 경우)
            int fileCount = 0;
            if (request.getFiles() != null && !request.getFiles().isEmpty()) {
                fileCount = uploadFiles(savedPortfolio.getId(), request.getFiles());
            }

            // 6. DTO 변환 및 반환
            return PortfolioDto.builder()
                    .portfolioId(savedPortfolio.getId())
                    .title(savedPortfolio.getTitle())
                    .thumbnailImageUrl(thumbnailUrl)
                    .imageCount(imageCount)
                    .fileCount(fileCount)
                    .createdAt(savedPortfolio.getCreatedAt())
                    .build();

        } catch (IOException e) {
            log.error("파일 업로드 중 오류 발생", e);
            throw PortfolioServerException.s3UploadFailed(e);
        }
    }

    /**
     * 포트폴리오 삭제 (Soft Delete)
     * @param portfolioId 삭제할 포트폴리오 ID
     * @param memberId 요청한 회원 ID
     * @return 삭제 시각
     */
    @Transactional
    public LocalDateTime deletePortfolio(Long portfolioId, Integer memberId) {
        // 1. 포트폴리오 조회
        Portfolio portfolio = portfolioRepository.findById(portfolioId)
                .orElseThrow(() -> PortfolioServerException.portfolioNotFound());

        // 2. 소유자 확인
        if (!portfolio.getMemberId().equals(memberId)) {
            throw PortfolioServerException.portfolioAccessDenied();
        }

        // 3. 이미 삭제된 포트폴리오인지 확인
        if (portfolio.getDeletedAt() != null) {
            throw PortfolioServerException.portfolioAlreadyDeleted();
        }

        // 4. Soft Delete: deleted_at 업데이트
        LocalDateTime deletedAt = LocalDateTime.now();
        Portfolio deletedPortfolio = Portfolio.builder()
                .id(portfolio.getId())
                .memberId(portfolio.getMemberId())
                .positionId(portfolio.getPositionId())
                .title(portfolio.getTitle())
                .description(portfolio.getDescription())
                .thumbnailImageUrl(portfolio.getThumbnailImageUrl())
                .createdAt(portfolio.getCreatedAt())
                .deletedAt(deletedAt)
                .build();

        portfolioRepository.save(deletedPortfolio);

        log.info("포트폴리오 삭제 완료 - ID: {}, deletedAt: {}", portfolioId, deletedAt);

        return deletedAt;
    }

    /**
     * 요청 유효성 검증
     */
    private void validateRequest(CreatePortfolioRequest request) {
        // 썸네일 검증
        validateImageFile(request.getThumbnailImage());

        // 이미지 개수 검증
        if (request.getImages() != null && request.getImages().size() > maxImages) {
            throw new IllegalArgumentException("이미지는 최대 " + maxImages + "개까지 업로드 가능합니다.");
        }

        // 각 이미지 검증
        if (request.getImages() != null) {
            for (MultipartFile image : request.getImages()) {
                validateImageFile(image);
            }
        }

        // 첨부파일 총 용량 검증
        if (request.getFiles() != null) {
            long totalFileSize = request.getFiles().stream()
                    .mapToLong(MultipartFile::getSize)
                    .sum();
            if (totalFileSize > maxTotalFileSize) {
                throw new FileSizeLimitExceededException(totalFileSize, maxTotalFileSize);
            }
        }
    }

    /**
     * 이미지 파일 검증
     */
    private void validateImageFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("파일이 비어있습니다.");
        }

        // 파일 크기 검증
        if (file.getSize() > maxImageSize) {
            throw new FileSizeLimitExceededException(file.getSize(), maxImageSize);
        }

        // 파일 타입 검증
        String contentType = file.getContentType();
        List<String> allowedTypes = Arrays.asList(allowedImageTypes.split(","));
        if (contentType == null || !allowedTypes.contains(contentType)) {
            throw new InvalidFileFormatException(contentType);
        }
    }

    /**
     * 썸네일 업로드
     */
    private String uploadThumbnail(MultipartFile thumbnailImage) throws IOException {
        return s3Service.upload(thumbnailImage, "portfolio/thumbnails");
    }

    /**
     * 이미지들 업로드
     */
    private int uploadImages(Long portfolioId, List<MultipartFile> images) throws IOException {
        byte order = 0;
        for (MultipartFile image : images) {
            ImageUploadResult result = imageService.uploadWithCompression(image, "portfolio/images");

            // 1. 원본 이미지 저장
            PortfolioImage originalImage = PortfolioImage.builder()
                    .portfolioId(portfolioId)
                    .imageUrl(result.originalUrl())  // 원본 URL
                    .imageOrder(order)
                    .imageSize((int) image.getSize())  // 원본 크기
                    .uploadedAt(LocalDateTime.now())
                    .build();

            PortfolioImage savedOriginal = portfolioImageRepository.save(originalImage);
            Long originalId = savedOriginal.getId();  // 원본 이미지 ID 추출

            // 2. 압축 이미지 저장 (원본 ID 참조)
            PortfolioImage compressedImage = PortfolioImage.builder()
                    .portfolioId(portfolioId)
                    .originalImageId(originalId)  // 원본 이미지 ID 참조
                    .imageUrl(result.compressedUrl())  // 압축 URL
                    .imageOrder(order++)
                    .imageSize((int)result.compressedSize())  // 압축된 크기
                    .uploadedAt(LocalDateTime.now())
                    .build();

            portfolioImageRepository.save(compressedImage);
        }
        return images.size();
    }

    /**
     * 첨부파일들 업로드
     */
    private int uploadFiles(Long portfolioId, List<MultipartFile> files) throws IOException {
        for (MultipartFile file : files) {
            String fileUrl = s3Service.upload(file, "portfolio/files");

            PortfolioFile portfolioFile = PortfolioFile.builder()
                    .portfolioId(portfolioId)
                    .originalFileName(file.getOriginalFilename())
                    .storedFileUrl(fileUrl)
                    .fileType(file.getContentType())
                    .fileSize((int) file.getSize())
                    .uploadedAt(LocalDateTime.now())
                    .build();

            portfolioFileRepository.save(portfolioFile);
        }
        return files.size();
    }
}