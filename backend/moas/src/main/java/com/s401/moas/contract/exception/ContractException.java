package com.s401.moas.contract.exception;

import com.s401.moas.global.exception.server.ServerException;

public class ContractException extends ServerException {
    public ContractException(ContractErrorCode errorCode) {
        super(errorCode);
    }

    public static ContractException contractNotFound() {
        return new ContractException(ContractErrorCode.CONTRACT_NOT_FOUND);
    }

    public static ContractException contractAccessDenied() {
        return new ContractException(ContractErrorCode.CONTRACT_ACCESS_DENIED);
    }

    public static ContractException cannotProcessNotPending() {
        return new ContractException(ContractErrorCode.CANNOT_PROCESS_NOT_PENDING);
    }

    public static ContractException cannotReofferNotDeclined(){
        return new ContractException(ContractErrorCode.CANNOT_REOFFER_NOT_DECLINED);
    }

    public static ContractException cannotWithdrawInvalidStatus() {
        return new ContractException(ContractErrorCode.CANNOT_WITHDRAW_INVALID_STATUS);
    }

    public static ContractException cannotFinalizeInvalidStatus() {
        return new ContractException(ContractErrorCode.CANNOT_FINALIZE_INVALID_STATUS);
    }

    public static ContractException signatureInvalid() {
        return new ContractException(ContractErrorCode.SIGNATURE_INVALID);
    }

    public static ContractException invalidStatusTransition() {
        return new ContractException(ContractErrorCode.INVALID_STATUS_TRANSITION);
    }
}