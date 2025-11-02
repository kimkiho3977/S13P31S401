package com.s401.moas.auth.exception;

import com.s401.moas.global.exception.server.ServerException;

/**
 * Auth 도메인 예외
 */
public class AuthException extends ServerException {

    public AuthException(AuthErrorCode errorCode) {
        super(errorCode);
    }

    public AuthException(AuthErrorCode errorCode, Throwable cause) {
        super(errorCode, cause);
    }

    public AuthException(AuthErrorCode errorCode, Object... args) {
        super(errorCode, args);
    }

    public AuthException(AuthErrorCode errorCode, Throwable cause, Object... args) {
        super(errorCode, cause, args);
    }

    // ============================================
    // 정적 팩토리 메소드들
    // ============================================

    public static AuthException invalidIdToken() {
        return new AuthException(AuthErrorCode.INVALID_ID_TOKEN);
    }

    public static AuthException invalidIdToken(Throwable cause) {
        return new AuthException(AuthErrorCode.INVALID_ID_TOKEN, cause);
    }
}

