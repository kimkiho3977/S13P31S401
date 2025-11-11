package com.s401.moas.admin.feepolicy.exception;

import lombok.Getter;

@Getter
public class FeePolicyException extends RuntimeException {

    private final FeePolicyErrorCode errorCode;

    public FeePolicyException(FeePolicyErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    public static FeePolicyException notFound() {
        return new FeePolicyException(FeePolicyErrorCode.FEE_POLICY_NOT_FOUND);
    }

    public static FeePolicyException invalidFeeRate() {
        return new FeePolicyException(FeePolicyErrorCode.INVALID_FEE_RATE);
    }

    public static FeePolicyException invalidStartDate() {
        return new FeePolicyException(FeePolicyErrorCode.INVALID_START_DATE);
    }

    public static FeePolicyException pastPolicyImmutable() {
        return new FeePolicyException(FeePolicyErrorCode.PAST_POLICY_IMMUTABLE);
    }
}