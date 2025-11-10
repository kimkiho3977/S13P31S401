/**
 * ContractDraftPage
 *
 * Description:
 * 리더가 지원자에게 계약서를 제안하는 페이지
 * - 계약 제목, 상세 설명, 기간, 총 금액 입력
 * - 유효성 검사 및 시각적 피드백
 */

import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { offerContract } from '@/api/contract';
import type { OfferContractRequest } from '@/types/contract';

function ContractDraftPage() {
  // 라우팅 훅
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // URL에서 applicationId 가져오기
  const applicationId = searchParams.get('applicationId');

  // 상태 관리
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 뒤로가기
  const handleBack = () => {
    navigate(-1);
  };

  /**
   * 금액 입력값에 천 단위 콤마를 추가
   * @param value - 사용자 입력 문자열
   * @returns 콤마가 추가된 숫자 문자열
   */
  const formatAmount = (value: string) => {
    const numbers = value.replace(/[^\d]/g, '');
    return numbers.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // 금액 변경 핸들러
  const handleAmountChange = (value: string) => {
    const formatted = formatAmount(value);
    setTotalAmount(formatted);
  };

  // 유효성 검사
  const isTitleValid = title.length > 0 && title.length <= 100;
  const isDescriptionValid = description.length > 0;
  const isStartDateValid = startDate.length > 0;
  const isEndDateValid = endDate.length > 0;
  const isTotalAmountValid = totalAmount.length > 0;

  // 에러 상태 헬퍼
  const getTitleError = () => submitted && !isTitleValid;
  const getDescriptionError = () => submitted && !isDescriptionValid;
  const getStartDateError = () => submitted && !isStartDateValid;
  const getEndDateError = () => submitted && !isEndDateValid;
  const getTotalAmountError = () => submitted && !isTotalAmountValid;

  /**
   * 폼 전체의 유효성을 검사
   * @returns 유효성 검사 통과 여부
   */
  const validateForm = () => {
    return (
      isTitleValid &&
      isDescriptionValid &&
      isStartDateValid &&
      isEndDateValid &&
      isTotalAmountValid
    );
  };

  // 폼 제출
  const handleSubmit = async () => {
    setSubmitted(true);

    if (!validateForm()) {
      return;
    }

    if (!applicationId) {
      alert('지원서 ID가 없습니다.');
      return;
    }

    // API 호출 준비
    const contractData: OfferContractRequest = {
      title,
      description,
      startAt: `${startDate}:00`, // datetime-local은 "2025-01-10T09:00" 형식 → ":00" 추가
      endAt: `${endDate}:00`, // datetime-local은 "2025-01-10T18:00" 형식 → ":00" 추가
      totalAmount: parseInt(totalAmount.replace(/,/g, '')),
    };

    try {
      setIsSubmitting(true);

      // 디버깅: 요청 데이터 출력
      console.log('📤 계약서 제출 요청:', {
        applicationId: Number(applicationId),
        contractData,
      });

      // API 호출
      const response = await offerContract(Number(applicationId), contractData);

      console.log('✅ 계약서 제출 성공:', response);

      // 성공 메시지 표시
      alert('계약서가 성공적으로 제출되었습니다.');

      // 이전 페이지로 이동
      navigate(-1);
    } catch (error: any) {
      console.error('❌ 계약서 제출 실패:', error);
      console.error('❌ 에러 응답:', error.response?.data);
      console.error('❌ 에러 상태:', error.response?.status);

      // 에러 메시지 처리
      if (error.response) {
        const { status, data } = error.response;

        switch (status) {
          case 400:
            alert('입력 값이 올바르지 않습니다. 다시 확인해주세요.');
            break;
          case 403:
            alert('해당 프로젝트의 리더만 계약서를 제시할 수 있습니다.');
            break;
          case 404:
            alert('지원서를 찾을 수 없습니다.');
            break;
          case 409:
            // 백엔드 에러 메시지를 그대로 표시
            alert(data?.message || '이미 처리된 지원서입니다.\n대기중인 지원서에만 계약을 제시할 수 있습니다.');
            break;
          default:
            alert('계약서 제출에 실패했습니다. 잠시 후 다시 시도해주세요.');
        }
      } else {
        alert('네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-[800px] px-8 py-16 font-pretendard">
      {/* 헤더 */}
      <div className="mb-12 flex items-center gap-4">
        <button
          onClick={handleBack}
          className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-moas-gray-1"
        >
          <ArrowLeft className="h-6 w-6 text-moas-text" />
        </button>
        <div>
          <h1 className="mb-2 text-[48px] font-bold leading-none text-moas-text">계약서 작성</h1>
          <p className="text-[18px] font-medium leading-relaxed text-moas-gray-6">
            지원자에게 제안할 계약 내용을 작성해주세요.
          </p>
        </div>
      </div>

      {/* 계약 제목 */}
      <section className="mb-8" id="title">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">계약 제목</label>
        <div className="relative">
          <Input
            type="text"
            placeholder="계약 제목을 입력하세요 (최대 100자)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`h-[56px] border-2 ${
              getTitleError()
                ? 'animate-shake border-moas-error'
                : submitted && isTitleValid
                  ? 'border-moas-state-1'
                  : 'border-moas-gray-3'
            }`}
            maxLength={100}
          />
          {submitted && isTitleValid && (
            <CheckCircle className="absolute right-14 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-state-1" />
          )}
          {getTitleError() && (
            <XCircle className="absolute right-14 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-error" />
          )}
          <span
            className={`absolute right-4 top-1/2 -translate-y-1/2 text-[14px] ${
              getTitleError()
                ? 'text-moas-error'
                : submitted && isTitleValid
                  ? 'text-moas-state-1'
                  : 'text-moas-gray-5'
            }`}
          >
            {title.length}/100
          </span>
        </div>
      </section>

      {/* 상세 설명 */}
      <section className="mb-8" id="description">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">상세 설명</label>
        <div className="relative">
          <textarea
            placeholder="계약 상세 내용을 작성해주세요"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`h-[200px] w-full resize-none rounded-xl border-2 px-4 py-3 text-[15px] outline-none transition-all focus:border-moas-main ${
              getDescriptionError()
                ? 'animate-shake border-moas-error'
                : submitted && isDescriptionValid
                  ? 'border-moas-state-1'
                  : 'border-moas-gray-3'
            }`}
          />
          {submitted && isDescriptionValid && (
            <CheckCircle className="absolute right-3 bottom-4 h-5 w-5 text-moas-state-1" />
          )}
          {getDescriptionError() && (
            <XCircle className="absolute right-3 bottom-4 h-5 w-5 text-moas-error" />
          )}
        </div>
      </section>

      {/* 계약 기간 */}
      <section className="mb-8">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">계약 기간</label>
        <div className="flex items-center gap-4">
          <div className="relative flex-1" id="startDate">
            <Input
              type="datetime-local"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={`h-[48px] ${
                getStartDateError()
                  ? 'animate-shake border-2 border-moas-error'
                  : submitted && isStartDateValid
                    ? 'border-2 border-moas-state-1'
                    : ''
              }`}
            />
          </div>
          <span className="text-[18px] text-moas-gray-6">-</span>
          <div className="relative flex-1" id="endDate">
            <Input
              type="datetime-local"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={`h-[48px] ${
                getEndDateError()
                  ? 'animate-shake border-2 border-moas-error'
                  : submitted && isEndDateValid
                    ? 'border-2 border-moas-state-1'
                    : ''
              }`}
            />
          </div>
        </div>
      </section>

      {/* 총 금액 */}
      <section className="mb-12" id="totalAmount">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">총 금액</label>
        <div className="relative">
          <Input
            type="text"
            placeholder="총 금액 (원)"
            value={totalAmount}
            onChange={(e) => handleAmountChange(e.target.value)}
            className={`h-[56px] border-2 ${
              getTotalAmountError()
                ? 'animate-shake border-moas-error'
                : submitted && isTotalAmountValid
                  ? 'border-moas-state-1'
                  : 'border-moas-gray-3'
            }`}
          />
          {submitted && isTotalAmountValid && (
            <CheckCircle className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-state-1" />
          )}
          {getTotalAmountError() && (
            <XCircle className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-error" />
          )}
        </div>
      </section>

      {/* 버튼 영역 */}
      <div className="flex justify-center gap-4">
        <Button
          onClick={handleBack}
          disabled={isSubmitting}
          className="h-[56px] w-[200px] rounded-xl bg-moas-gray-3 text-[18px] font-bold text-moas-text hover:bg-moas-gray-4 disabled:cursor-not-allowed disabled:opacity-50"
        >
          취소
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="h-[56px] w-[200px] rounded-xl bg-moas-main text-[18px] font-bold text-moas-text hover:bg-moas-main/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? '제출 중...' : '제출'}
        </Button>
      </div>
    </div>
  );
}

export default ContractDraftPage;
