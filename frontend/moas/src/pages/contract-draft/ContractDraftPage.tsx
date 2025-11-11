/**
 * ContractDraftPage
 *
 * Description:
 * 리더가 지원자에게 계약서를 제안하는 페이지
 * - 계약 제목, 상세 설명, 기간, 총 금액 입력
 * - 유효성 검사 및 시각적 피드백
 */

import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { offerContract, updateContract } from '@/api/contract';
import type { OfferContractRequest, Contract } from '@/types/contract';
import { ConfirmModal } from '@/components/common/ConfirmModal';

function ContractDraftPage() {
  // 라우팅 훅
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  // URL에서 applicationId 가져오기 (신규 계약)
  const applicationId = searchParams.get('applicationId');

  // location state에서 mode와 contract 가져오기 (수정 모드)
  const mode = location.state?.mode as 'create' | 'edit' | undefined;
  const existingContract = location.state?.contract as Contract | undefined;

  // 상태 관리
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDateOnly, setStartDateOnly] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDateOnly, setEndDateOnly] = useState('');
  const [endTime, setEndTime] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 시간 옵션 생성 (00:00 ~ 23:00)
  const hourOptions = Array.from({ length: 24 }, (_, i) => ({
    value: String(i).padStart(2, '0'),
    label: `${String(i).padStart(2, '0')}:00`,
  }));

  // 모달 상태
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // 현재 날짜와 시간을 1시간 단위로 올림 처리하여 반환
  const getMinDateAndTime = () => {
    const now = new Date();
    const minutes = now.getMinutes();

    // 1시간 단위로 올림
    if (minutes > 0) {
      now.setHours(now.getHours() + 1);
    }
    now.setMinutes(0);
    now.setSeconds(0);
    now.setMilliseconds(0);

    // 날짜와 시간 분리 (YYYY-MM-DD, HH)
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');

    return {
      date: `${year}-${month}-${day}`,
      time: hours,
    };
  };

  // 최소 날짜 가져오기 (오늘 날짜)
  const getMinDate = () => {
    return getMinDateAndTime().date;
  };

  // edit 모드일 때 기존 계약 정보로 폼 초기화
  useEffect(() => {
    if (mode === 'edit' && existingContract) {
      setTitle(existingContract.title);
      setDescription(existingContract.description);

      // ISO datetime을 날짜와 시간으로 분리
      // "2023-11-20T09:00:00" -> date: "2023-11-20", time: "09"
      const [startDatePart, startTimePart] = existingContract.startAt.split('T');
      const [endDatePart, endTimePart] = existingContract.endAt.split('T');
      const startHour = startTimePart.substring(0, 2);
      const endHour = endTimePart.substring(0, 2);

      // 현재 최소 날짜/시간 가져오기
      const { date: minDate, time: minTime } = getMinDateAndTime();

      // 시작 날짜/시간이 과거인지 확인
      const startDateTime = new Date(`${startDatePart}T${startHour}:00:00`);
      const minDateTime = new Date(`${minDate}T${minTime}:00:00`);

      let adjustedStartDate = startDatePart;
      let adjustedStartTime = startHour;

      if (startDateTime < minDateTime) {
        // 과거라면 현재 시간으로 조정
        adjustedStartDate = minDate;
        adjustedStartTime = minTime;
        console.log('⏰ 시작 시간이 과거입니다. 현재 시간으로 조정:', `${startDatePart} ${startHour}:00`, '->', `${minDate} ${minTime}:00`);
      }

      // 종료 날짜/시간 조정
      const adjustedStartDateTime = new Date(`${adjustedStartDate}T${adjustedStartTime}:00:00`);
      const endDateTime = new Date(`${endDatePart}T${endHour}:00:00`);

      let adjustedEndDate = endDatePart;
      let adjustedEndTime = endHour;

      if (endDateTime <= adjustedStartDateTime) {
        // 종료 시간이 시작 시간보다 이전이면 시작 시간 + 1시간으로 설정
        const newEndDate = new Date(adjustedStartDateTime);
        newEndDate.setHours(newEndDate.getHours() + 1);

        const year = newEndDate.getFullYear();
        const month = String(newEndDate.getMonth() + 1).padStart(2, '0');
        const day = String(newEndDate.getDate()).padStart(2, '0');
        const hours = String(newEndDate.getHours()).padStart(2, '0');

        adjustedEndDate = `${year}-${month}-${day}`;
        adjustedEndTime = hours;

        console.log('⏰ 종료 시간이 시작 시간보다 이전입니다. 조정:', `${endDatePart} ${endHour}:00`, '->', `${adjustedEndDate} ${adjustedEndTime}:00`);
      }

      setStartDateOnly(adjustedStartDate);
      setStartTime(adjustedStartTime);
      setEndDateOnly(adjustedEndDate);
      setEndTime(adjustedEndTime);
      setTotalAmount(formatAmount(existingContract.totalAmount.toString()));
    }
  }, [mode, existingContract]);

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
  const isStartDateValid = startDateOnly.length > 0 && startTime.length > 0;
  const isEndDateValid = endDateOnly.length > 0 && endTime.length > 0;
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

    // edit 모드: 계약서 재작성 (수정)
    if (mode === 'edit' && existingContract) {
      try {
        setIsSubmitting(true);

        const updateData = {
          description,
          startAt: `${startDateOnly}T${startTime}:00:00`,
          endAt: `${endDateOnly}T${endTime}:00:00`,
          totalAmount: parseInt(totalAmount.replace(/,/g, '')),
        };

        console.log('📤 계약서 수정 요청:', {
          contractId: existingContract.contractId,
          updateData,
        });

        const response = await updateContract(existingContract.contractId, updateData);

        console.log('✅ 계약서 수정 성공:', response);

        setShowSuccessModal(true);
      } catch (error: any) {
        console.error('❌ 계약서 수정 실패:', error);
        console.error('❌ 에러 응답:', error.response?.data);
        console.error('❌ 에러 상태:', error.response?.status);

        if (error.response) {
          const { status, data } = error.response;

          switch (status) {
            case 400:
              setErrorMessage('입력 값이 올바르지 않습니다. 다시 확인해주세요.');
              break;
            case 403:
              setErrorMessage('해당 계약의 리더만 수정할 수 있습니다.');
              break;
            case 404:
              setErrorMessage('계약을 찾을 수 없습니다.');
              break;
            case 409:
              setErrorMessage(data?.message || '계약이 수정 가능한 상태가 아닙니다.');
              break;
            default:
              setErrorMessage('계약서 수정에 실패했습니다. 잠시 후 다시 시도해주세요.');
          }
        } else {
          setErrorMessage('네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
        }
        setShowErrorModal(true);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // create 모드: 신규 계약서 제출
    if (!applicationId) {
      setErrorMessage('지원서 ID가 없습니다.');
      setShowErrorModal(true);
      return;
    }

    // API 호출 준비
    const contractData: OfferContractRequest = {
      title,
      description,
      startAt: `${startDateOnly}T${startTime}:00:00`,
      endAt: `${endDateOnly}T${endTime}:00:00`,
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

      setShowSuccessModal(true);
    } catch (error: any) {
      console.error('❌ 계약서 제출 실패:', error);
      console.error('❌ 에러 응답:', error.response?.data);
      console.error('❌ 에러 상태:', error.response?.status);

      // 에러 메시지 처리
      if (error.response) {
        const { status, data } = error.response;

        switch (status) {
          case 400:
            setErrorMessage('입력 값이 올바르지 않습니다. 다시 확인해주세요.');
            break;
          case 403:
            setErrorMessage('해당 프로젝트의 리더만 계약서를 제시할 수 있습니다.');
            break;
          case 404:
            setErrorMessage('지원서를 찾을 수 없습니다.');
            break;
          case 409:
            setErrorMessage(data?.message || '이미 처리된 지원서입니다.\n대기중인 지원서에만 계약을 제시할 수 있습니다.');
            break;
          default:
            setErrorMessage('계약서 제출에 실패했습니다. 잠시 후 다시 시도해주세요.');
        }
      } else {
        setErrorMessage('네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
      }
      setShowErrorModal(true);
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
          <h1 className="mb-2 text-[48px] font-bold leading-none text-moas-text">
            {mode === 'edit' ? '계약서 재작성' : '계약서 작성'}
          </h1>
          <p className="text-[18px] font-medium leading-relaxed text-moas-gray-6">
            {mode === 'edit'
              ? '수정된 계약 내용을 작성해주세요.'
              : '지원자에게 제안할 계약 내용을 작성해주세요.'}
          </p>
        </div>
      </div>

      {/* 계약 제목 */}
      <section className="mb-8" id="title">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">계약 제목</label>
        {mode === 'edit' && (
          <p className="mb-2 text-[14px] text-moas-gray-6">계약 제목은 수정할 수 없습니다.</p>
        )}
        <div className="relative">
          <Input
            type="text"
            placeholder="계약 제목을 입력하세요 (최대 100자)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={mode === 'edit'}
            className={`h-[56px] border-2 ${
              mode === 'edit'
                ? 'cursor-not-allowed bg-moas-gray-1'
                : getTitleError()
                  ? 'animate-shake border-moas-error'
                  : submitted && isTitleValid
                    ? 'border-moas-state-1'
                    : 'border-moas-gray-3'
            }`}
            maxLength={100}
          />
          {submitted && isTitleValid && !mode && (
            <CheckCircle className="absolute right-14 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-state-1" />
          )}
          {getTitleError() && !mode && (
            <XCircle className="absolute right-14 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-error" />
          )}
          {mode !== 'edit' && (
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
          )}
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
        <p className="mb-2 text-[14px] text-moas-gray-6">시간은 1시간 단위로 선택 가능합니다.</p>
        <div className="flex items-center gap-4">
          {/* 시작 날짜와 시간 */}
          <div className="flex flex-1 gap-2" id="startDate">
            <Input
              type="date"
              value={startDateOnly}
              onChange={(e) => setStartDateOnly(e.target.value)}
              min={getMinDate()}
              className={`h-[48px] flex-1 ${
                getStartDateError()
                  ? 'animate-shake border-2 border-moas-error'
                  : submitted && isStartDateValid
                    ? 'border-2 border-moas-state-1'
                    : ''
              }`}
            />
            <select
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className={`h-[48px] rounded-xl border px-3 text-[15px] outline-none transition-all focus:border-moas-main ${
                getStartDateError()
                  ? 'animate-shake border-2 border-moas-error'
                  : submitted && isStartDateValid
                    ? 'border-2 border-moas-state-1'
                    : 'border-moas-gray-3'
              }`}
            >
              <option value="">시간</option>
              {hourOptions.map((hour) => (
                <option key={hour.value} value={hour.value}>
                  {hour.label}
                </option>
              ))}
            </select>
          </div>

          <span className="text-[18px] text-moas-gray-6">-</span>

          {/* 종료 날짜와 시간 */}
          <div className="flex flex-1 gap-2" id="endDate">
            <Input
              type="date"
              value={endDateOnly}
              onChange={(e) => setEndDateOnly(e.target.value)}
              min={startDateOnly || getMinDate()}
              className={`h-[48px] flex-1 ${
                getEndDateError()
                  ? 'animate-shake border-2 border-moas-error'
                  : submitted && isEndDateValid
                    ? 'border-2 border-moas-state-1'
                    : ''
              }`}
            />
            <select
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className={`h-[48px] rounded-xl border px-3 text-[15px] outline-none transition-all focus:border-moas-main ${
                getEndDateError()
                  ? 'animate-shake border-2 border-moas-error'
                  : submitted && isEndDateValid
                    ? 'border-2 border-moas-state-1'
                    : 'border-moas-gray-3'
              }`}
            >
              <option value="">시간</option>
              {hourOptions.map((hour) => (
                <option key={hour.value} value={hour.value}>
                  {hour.label}
                </option>
              ))}
            </select>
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
          {isSubmitting ? (mode === 'edit' ? '수정 중...' : '제출 중...') : mode === 'edit' ? '수정' : '제출'}
        </Button>
      </div>

      {/* 성공 모달 */}
      {showSuccessModal && (
        <ConfirmModal
          message={
            mode === 'edit'
              ? '계약서가 성공적으로 재제시되었습니다.\n아티스트의 응답을 기다려주세요.'
              : '계약서가 성공적으로 제출되었습니다.'
          }
          confirmText="확인"
          onConfirm={() => {
            setShowSuccessModal(false);
            navigate(-1);
          }}
        />
      )}

      {/* 에러 모달 */}
      {showErrorModal && (
        <ConfirmModal
          message={errorMessage}
          confirmText="확인"
          onConfirm={() => {
            setShowErrorModal(false);
            setErrorMessage('');
          }}
          type="danger"
        />
      )}
    </div>
  );
}

export default ContractDraftPage;
