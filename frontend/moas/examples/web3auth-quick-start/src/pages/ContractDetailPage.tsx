// src/pages/ContractDetailPage.tsx

import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import apiClient from '../services/apiClient';
import { 
    ContractDetailResponse, 
    ContractFinalizeResponseData 
} from '../types/api';
import Eip712Signer from '../components/Eip712Signer';
import { loadTossPayments } from '@tosspayments/tosspayments-sdk';
import CheckoutWidget from '../components/CheckoutWidget';

// TODO: 실제 로그인 유저 정보를 가져오는 로직으로 교체
const useCurrentUser = () => ({
    id: 2, 
    role: 'LEADER'
    // id: 1, 
    // role: 'ARTIST'
});

interface PaymentWidgetInfo {
  orderId: string;
  orderName: string;
  customerName: string;
  amount: number;
}

const ContractDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const currentUser = useCurrentUser();
    const tossClientKey = 'test_ck_GePWvyJnrKPJEW605QW18gLzN97E'; // 토스페이먼츠 테스트 클라이언트 키
    const [contractData, setContractData] = useState<ContractDetailResponse | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [showCheckout, setShowCheckout] = useState(false);
    const [paymentInfo, setPaymentInfo] = useState<PaymentWidgetInfo | null>(null);

    useEffect(() => {
        if (!id) return;
        const fetchContract = async () => {
            setIsLoading(true);
            try {
                const response = await apiClient.get<ContractDetailResponse>(`/contracts/${id}`);
                setContractData(response.data);
            } catch (err: any) {
                setError(err.response?.data?.message || '계약 정보를 불러오는 데 실패했습니다.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchContract();
    }, [id]);

    const handleAcceptSuccess = useCallback(async (signature: `0x${string}`) => {
        if (!contractData) return;
        setIsSubmitting(true);
        try {
            await apiClient.post(`/contracts/${contractData.contractId}/accept`, {
                artistSignature: signature,
            });
            alert('계약 수락이 완료되었습니다.');
            window.location.reload(); 
        } catch (err: any) {
            alert(err.response?.data?.message || '계약 수락에 실패했습니다.');
        } finally {
            setIsSubmitting(false);
        }
    }, [contractData]);

    const handleFinalizeSuccess = useCallback(async (signature: `0x${string}`) => {
        console.log("1. [handleFinalizeSuccess] 함수 시작됨. 서명 값:", signature);
        if (!contractData) {
            console.error("1-ERROR: contractData가 없습니다.");
            return;
        }

        setIsSubmitting(true);
        try {
            console.log("2. [handleFinalizeSuccess] 백엔드 /finalize API 호출 시작...");
            const response = await apiClient.post<ContractFinalizeResponseData>(
                `/contracts/${contractData.contractId}/finalize`,
                { leaderSignature: signature }
            );
            const finalizeData = response.data;
            console.log("3. [handleFinalizeSuccess] 백엔드 API 호출 성공! 받은 결제 정보:", finalizeData);

            if (!finalizeData || !finalizeData.paymentInfo) {
                throw new Error("백엔드로부터 올바른 결제 정보를 받지 못했습니다.");
            }
            
            setPaymentInfo({
                orderId: finalizeData.paymentInfo.orderId,
                orderName: finalizeData.paymentInfo.productName,
                customerName: finalizeData.paymentInfo.customerName,
                amount: finalizeData.paymentInfo.amount,
            });
            setShowCheckout(true); // 결제 위젯을 보여주도록 상태 변경
        } catch (err: any) {
            alert('계약 체결 정보 생성에 실패했습니다: ' + (err.message || ''));
        } finally {
            setIsSubmitting(false);
        }
    }, [contractData, setPaymentInfo, setShowCheckout]);

    const handleSignError = useCallback((err: Error) => {
        alert(`서명 오류: ${err.message}`);
    }, []);

    if (isLoading) return <div>로딩 중...</div>;
    if (error) return <div style={{ color: 'red' }}>오류: {error}</div>;
    if (!contractData) return <div>계약 정보를 찾을 수 없습니다.</div>;

    const isArtist = currentUser.role === 'ARTIST' && currentUser.id === contractData.artist.userId;
    const isLeader = currentUser.role === 'LEADER' && currentUser.id === contractData.leader.userId;

    return (
        <div style={{ padding: '20px' }}>
            {/* 결제 위젯을 보여줘야 할 때, 기존 상세 정보는 숨기고 위젯만 보여줍니다. */}
            {showCheckout && paymentInfo ? (
                <CheckoutWidget paymentInfo={paymentInfo} />
            ) : (
                <>
            <h1>계약 상세: {contractData.title}</h1>
            <p><strong>상태:</strong> {contractData.status}</p>
            <p><strong>금액:</strong> {contractData.totalAmount.toLocaleString()}원</p>
            <hr />

            {isArtist && contractData.status === 'PENDING' && (
                <div>
                    <h3>아티스트 서명</h3>
                    <Eip712Signer
                        contractId={contractData.contractId}
                        onSignSuccess={handleAcceptSuccess}
                        onSignError={handleSignError}
                        disabled={isSubmitting}
                        buttonText="동의 및 서명하기"
                    />
                </div>
            )}
            
            {isLeader && contractData.status === 'ARTIST_SIGNED' && (
                <div>
                    <h3>리더 서명 및 결제</h3>
                    <Eip712Signer
                        contractId={contractData.contractId}
                        onSignSuccess={handleFinalizeSuccess}
                        onSignError={handleSignError}
                        disabled={isSubmitting}
                        buttonText="최종 서명 및 결제하기"
                    />
                </div>
            )}
            </>
            )}
        </div>
    );
};

export default ContractDetailPage;