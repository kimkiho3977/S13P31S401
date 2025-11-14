package com.s401.moas.admin.member.exception;

import lombok.Getter;

@Getter
public class AdminMemberException extends RuntimeException {

    private final AdminMemberErrorCode errorCode;

    public AdminMemberException(AdminMemberErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public AdminMemberException(AdminMemberErrorCode errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
    }

    // Static factory methods
    public static AdminMemberException invalidParameter(String paramName, String detail) {
        return new AdminMemberException(
                AdminMemberErrorCode.INVALID_PARAMETER,
                String.format("%s: %s", paramName, detail)
        );
    }

    public static AdminMemberException memberNotFound() {
        return new AdminMemberException(AdminMemberErrorCode.MEMBER_NOT_FOUND);
    }

    public static AdminMemberException memberAlreadyDeleted() {
        return new AdminMemberException(AdminMemberErrorCode.MEMBER_ALREADY_DELETED);
    }
}