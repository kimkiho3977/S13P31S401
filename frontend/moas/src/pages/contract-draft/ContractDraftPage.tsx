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

function ContractDraftPage() {
  // 라우팅 훅
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // URL에서 applicationId 가져오기
  const applicationId = searchParams.get('applicationId');

  // 상태 관리
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [submitted, setSubmitted] = useState(false);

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
  const isDescriptionValid = description.length > 0 && description.length <= 1000;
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
  const handleSubmit = () => {
    setSubmitted(true);

    if (!validateForm()) {
      return;
    }

    // TODO: API 호출
    // POST /api/applications/{applicationId}/offer-contract
    const contractData = {
      title,
      description,
      startAt: new Date(startDate).toISOString(),
      endAt: new Date(endDate).toISOString(),
      totalAmount: parseInt(totalAmount.replace(/,/g, '')),
    };

    console.log('계약서 제출:', {
      applicationId,
      ...contractData,
    });

    // 목업: 성공 시 이전 페이지로 이동
    alert('계약서가 성공적으로 제출되었습니다.');
    navigate(-1);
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
            placeholder="계약 상세 내용을 작성해주세요 (최대 1000자)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`h-[200px] w-full resize-none rounded-xl border-2 px-4 py-3 text-[15px] outline-none transition-all focus:border-moas-main ${
              getDescriptionError()
                ? 'animate-shake border-moas-error'
                : submitted && isDescriptionValid
                  ? 'border-moas-state-1'
                  : 'border-moas-gray-3'
            }`}
            maxLength={1000}
          />
          {submitted && isDescriptionValid && (
            <CheckCircle className="absolute right-18 bottom-4 h-5 w-5 text-moas-state-1" />
          )}
          {getDescriptionError() && (
            <XCircle className="absolute right-18 bottom-4 h-5 w-5 text-moas-error" />
          )}
          <span
            className={`absolute bottom-4 right-4 text-[14px] ${
              getDescriptionError()
                ? 'text-moas-error'
                : submitted && isDescriptionValid
                  ? 'text-moas-state-1'
                  : 'text-moas-gray-5'
            }`}
          >
            {description.length}/1000
          </span>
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
          className="h-[56px] w-[200px] rounded-xl bg-moas-gray-3 text-[18px] font-bold text-moas-text hover:bg-moas-gray-4"
        >
          취소
        </Button>
        <Button
          onClick={handleSubmit}
          className="h-[56px] w-[200px] rounded-xl bg-moas-main text-[18px] font-bold text-moas-text hover:bg-moas-main/90"
        >
          제출
        </Button>
      </div>
    </div>
  );
}

export default ContractDraftPage;
