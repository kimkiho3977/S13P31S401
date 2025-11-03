package com.s401.moas.portfolio.exception;

import com.s401.moas.global.exception.server.ServerException;

/**
 * Portfolio 도메인 서버 예외
 */
public class PortfolioServerException extends ServerException {

    public PortfolioServerException(PortfolioErrorCode errorCode) {
        super(errorCode);
    }

    public PortfolioServerException(PortfolioErrorCode errorCode, Throwable cause) {
        super(errorCode, cause);
    }

    public PortfolioServerException(PortfolioErrorCode errorCode, Object... args) {
        super(errorCode, args);
    }

    public PortfolioServerException(PortfolioErrorCode errorCode, Throwable cause, Object... args) {
        super(errorCode, cause, args);
    }

    // ============================================
    // 정적 팩토리 메소드들
    // ============================================

    // S3 파일 처리 관련
    public static PortfolioServerException s3UploadFailed(Throwable cause) {
        return new PortfolioServerException(PortfolioErrorCode.S3_UPLOAD_FAILED, cause);
    }

    public static PortfolioServerException s3DeleteFailed(Throwable cause) {
        return new PortfolioServerException(PortfolioErrorCode.S3_DELETE_FAILED, cause);
    }

    // 이미지 처리 관련
    public static PortfolioServerException imageCompressionFailed(Throwable cause) {
        return new PortfolioServerException(PortfolioErrorCode.IMAGE_COMPRESSION_FAILED, cause);
    }

    public static PortfolioServerException imageProcessingFailed(Throwable cause) {
        return new PortfolioServerException(PortfolioErrorCode.IMAGE_PROCESSING_FAILED, cause);
    }

    // 포트폴리오 CRUD 관련
    public static PortfolioServerException portfolioNotFound() {
        return new PortfolioServerException(PortfolioErrorCode.PORTFOLIO_NOT_FOUND);
    }

    public static PortfolioServerException portfolioNotFound(Long portfolioId) {
        return new PortfolioServerException(PortfolioErrorCode.PORTFOLIO_NOT_FOUND, portfolioId);
    }

    public static PortfolioServerException portfolioSaveFailed(Throwable cause) {
        return new PortfolioServerException(PortfolioErrorCode.PORTFOLIO_SAVE_FAILED, cause);
    }

    public static PortfolioServerException portfolioUpdateFailed(Throwable cause) {
        return new PortfolioServerException(PortfolioErrorCode.PORTFOLIO_UPDATE_FAILED, cause);
    }

    public static PortfolioServerException portfolioDeleteFailed(Throwable cause) {
        return new PortfolioServerException(PortfolioErrorCode.PORTFOLIO_DELETE_FAILED, cause);
    }

    // 데이터베이스 관련
    public static PortfolioServerException databaseError(Throwable cause) {
        return new PortfolioServerException(PortfolioErrorCode.DATABASE_ERROR, cause);
    }

    public static PortfolioServerException portfolioAccessDenied() {
        return new PortfolioServerException(PortfolioErrorCode.PORTFOLIO_ACCESS_DENIED);
    }

    public static PortfolioServerException portfolioAlreadyDeleted() {
        return new PortfolioServerException(PortfolioErrorCode.PORTFOLIO_ALREADY_DELETED);
    }

    // 포트폴리오 수정 관련
    public static PortfolioServerException invalidImageSequence(String sequence) {
        return new PortfolioServerException(PortfolioErrorCode.INVALID_IMAGE_SEQUENCE, sequence);
    }

    public static PortfolioServerException invalidFileSequence(String sequence) {
        return new PortfolioServerException(PortfolioErrorCode.INVALID_FILE_SEQUENCE, sequence);
    }

    public static PortfolioServerException invalidImageIndex(int index) {
        return new PortfolioServerException(PortfolioErrorCode.INVALID_IMAGE_INDEX, index);
    }

    public static PortfolioServerException invalidFileIndex(int index) {
        return new PortfolioServerException(PortfolioErrorCode.INVALID_FILE_INDEX, index);
    }

    public static PortfolioServerException thumbnailRequired() {
        return new PortfolioServerException(PortfolioErrorCode.THUMBNAIL_REQUIRED);
    }

    public static PortfolioServerException positionNotFound() {
        return new PortfolioServerException(PortfolioErrorCode.POSITION_NOT_FOUND);
    }

    public static PortfolioServerException categoryNotFound() {
        return new PortfolioServerException(PortfolioErrorCode.CATEGORY_NOT_FOUND);
    }

    public static PortfolioServerException originalImageNotFound() {
        return new PortfolioServerException(PortfolioErrorCode.ORIGINAL_IMAGE_NOT_FOUND);
    }

    public static PortfolioServerException portfolioAlreadyExistsForPosition(Integer positionId) {
        return new PortfolioServerException(PortfolioErrorCode.PORTFOLIO_ALREADY_EXISTS_FOR_POSITION, positionId);
    }

    public static PortfolioServerException portfolioNotFoundForPosition(Integer positionId) {
        return new PortfolioServerException(PortfolioErrorCode.PORTFOLIO_NOT_FOUND_FOR_POSITION, positionId);
    }
}
