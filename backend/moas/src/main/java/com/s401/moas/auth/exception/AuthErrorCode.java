package com.s401.moas.auth.exception;

import com.s401.moas.global.exception.server.ServerErrorCode;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum AuthErrorCode implements ServerErrorCode {

    // === 클라이언트 오류 (4xx) ===
    INVALID_ID_TOKEN(
            "AUTH_C001", "유효하지 않은 ID 토큰입니다.", HttpStatus.UNAUTHORIZED
    );

    private final String code;
    private final String message;
    private final HttpStatus httpStatus;

    @Override
    public String getCode() {
        return this.code;
    }

    @Override
    public String getMessage() {
        return this.message;
    }

    @Override
    public HttpStatus getHttpStatus() {
        return this.httpStatus;
    }
}

