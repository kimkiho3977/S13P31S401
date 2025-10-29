package com.s401.moas.global.exception;

import com.s401.moas.global.exception.server.ServerException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
//import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.time.format.DateTimeParseException;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    // ==================== 4xx 클라이언트 오류 ====================

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ClientErrorResponse> handleResourceNotFound(ResourceNotFoundException e) {
        log.warn("Resource not found: {}", e.getMessage());

        ClientErrorResponse response = ClientErrorResponse.of(
                HttpStatus.NOT_FOUND,
                e.getMessage()
        );
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

//    @ExceptionHandler(AccessDeniedException.class)
//    public ResponseEntity<ClientErrorResponse> handleAccessDenied(AccessDeniedException e) {
//        log.warn("Access denied: {}", e.getMessage());
//
//        ClientErrorResponse response = ClientErrorResponse.of(
//                HttpStatus.FORBIDDEN,
//                "접근 권한이 없습니다."
//        );
//        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
//    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ClientErrorResponse> handleIllegalArgument(IllegalArgumentException e) {
        log.warn("Illegal argument: {}", e.getMessage());

        ClientErrorResponse response = ClientErrorResponse.of(
                HttpStatus.BAD_REQUEST,
                e.getMessage()
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ClientErrorResponse> handleValidation(MethodArgumentNotValidException e) {
        log.warn("Validation failed: {}", e.getMessage());

        String errorMessage = e.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .reduce((msg1, msg2) -> msg1 + ", " + msg2)
                .orElse("입력값이 올바르지 않습니다.");

        ClientErrorResponse response = ClientErrorResponse.of(
                HttpStatus.BAD_REQUEST,
                errorMessage
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(DateTimeParseException.class)
    public ResponseEntity<ClientErrorResponse> handleDateTimeParseException(DateTimeParseException e) {
        log.warn("Invalid date format: {}", e.getMessage());

        ClientErrorResponse response = ClientErrorResponse.of(
                HttpStatus.BAD_REQUEST,
                "올바르지 않은 날짜 형식입니다."
        );
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ClientErrorResponse> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException e) {
        log.warn("File size limit exceeded: {}", e.getMessage());

        ClientErrorResponse response = ClientErrorResponse.of(
                HttpStatus.PAYLOAD_TOO_LARGE,
                "파일 용량이 너무 큽니다."
        );
        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body(response);
    }

    @ExceptionHandler(InvalidFileFormatException.class)
    public ResponseEntity<ClientErrorResponse> handleInvalidFileFormat(InvalidFileFormatException e) {
        log.warn("Invalid file format: {}", e.getMessage());

        ClientErrorResponse response = ClientErrorResponse.of(
                HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                e.getMessage()
        );
        return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE).body(response);
    }

    @ExceptionHandler(FileSizeLimitExceededException.class)
    public ResponseEntity<ClientErrorResponse> handleFileSizeLimitExceeded(FileSizeLimitExceededException e) {
        log.warn("File size limit exceeded: {}", e.getMessage());

        ClientErrorResponse response = ClientErrorResponse.of(
                HttpStatus.PAYLOAD_TOO_LARGE,
                e.getMessage()
        );
        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body(response);
    }

    // ==================== 5xx 서버 오류 ====================

    @ExceptionHandler(ServerException.class)
    public ResponseEntity<ErrorResponse> handleServerException(ServerException e) {
        log.error("Server exception occurred: {} - {}", e.getCode(), e.getMessage(), e);

        ErrorResponse response = ErrorResponse.builder()
                .errorCode(e.getCode())
                .message(e.getMessage())
                .timestamp(System.currentTimeMillis())
                .build();

        return ResponseEntity.status(e.getHttpStatus()).body(response);
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<ErrorResponse> handleIllegalState(IllegalStateException e) {
        log.error("System state error: {}", e.getMessage(), e);

        ErrorResponse response = ErrorResponse.of("SYSTEM_ERROR", e.getMessage());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneralException(Exception e) {
        log.error("Unexpected Exception: {}", e.getMessage(), e);

        ErrorResponse errorResponse = ErrorResponse.builder()
                .errorCode("INTERNAL_SERVER_ERROR")
                .message("서버 내부 오류가 발생했습니다.")
                .timestamp(System.currentTimeMillis())
                .build();

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
    }
}
