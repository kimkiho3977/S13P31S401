package com.s401.moas.admin.feepolicy.exception;

import com.s401.moas.global.exception.base.BaseErrorCode;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum FeePolicyErrorCode implements BaseErrorCode {

    FEE_POLICY_NOT_FOUND(
            "FEE_POLICY_NOT_FOUND", "수수료 정책을 찾을 수 없습니다.", HttpStatus.NOT_FOUND
    ),
    INVALID_FEE_RATE(
            "INVALID_FEE_RATE", "수수료율은 0~100% 사이여야 합니다.", HttpStatus.BAD_REQUEST
    ),
    INVALID_START_DATE(
            "INVALID_START_DATE", "적용 시작일은 미래 날짜여야 합니다.", HttpStatus.BAD_REQUEST
    ),
    PAST_POLICY_IMMUTABLE(
            "PAST_POLICY_IMMUTABLE", "과거 또는 현재 정책은 변경할 수 없습니다.", HttpStatus.BAD_REQUEST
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