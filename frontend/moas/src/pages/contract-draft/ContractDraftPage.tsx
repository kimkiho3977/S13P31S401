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

  // 실시간 에러 메시지 상태
  const [startDateError, setStartDateError] = useState('');
  const [endDateError, setEndDateError] = useState('');
  const [amountError, setAmountError] = useState('');
  const [invalidInputDetected, setInvalidInputDetected] = useState(false);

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

  // 시작 날짜가 오늘인 경우, 현재 시간 이전의 시간 비활성화
  const getDisabledStartHours = () => {
    const { date: minDate, time: minTime } = getMinDateAndTime();
    const today = minDate;

    if (startDateOnly === today) {
      const minHour = parseInt(minTime);
      return Array.from({ length: 24 }, (_, i) => i < minHour);
    }
    return Array.from({ length: 24 }, () => false);
  };

  // 종료 날짜가 시작 날짜와 같은 경우, 시작 시간 이전 비활성화
  const getDisabledEndHours = () => {
    if (endDateOnly === startDateOnly && startTime) {
      const startHour = parseInt(startTime);
      return Array.from({ length: 24 }, (_, i) => i <= startHour);
    }
    return Array.from({ length: 24 }, () => false);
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
    // 숫자가 아닌 문자가 포함되어 있는지 확인
    const hasInvalidChars = /[^\d,]/.test(value);

    if (hasInvalidChars) {
      // 비정상 입력 감지
      setInvalidInputDetected(true);

      // 1초 후 자동으로 피드백 제거
      setTimeout(() => {
        setInvalidInputDetected(false);
      }, 1000);
    }

    const formatted = formatAmount(value);
    setTotalAmount(formatted);

    // 실시간 금액 유효성 검사
    validateAmount(formatted);
  };

  /**
   * 시작 날짜/시간 유효성 검사
   * @returns 에러 메시지 (없으면 빈 문자열)
   */
  const validateStartDate = () => {
    // 둘 다 비어있으면 에러 표시 안 함 (초기 상태)
    if (!startDateOnly && !startTime) {
      setStartDateError('');
      return '';
    }

    // 하나만 입력된 경우
    if (!startDateOnly || !startTime) {
      setStartDateError('계약 시작일은 필수입니다');
      return '계약 시작일은 필수입니다';
    }

    // 현재 시간과 비교 (날짜 + 시간 모두 고려)
    const now = new Date();
    const selectedDateTime = new Date(`${startDateOnly}T${startTime}:00:00`);

    if (selectedDateTime < now) {
      setStartDateError('계약 시작일은 현재 또는 미래 시점이어야 합니다');
      return '계약 시작일은 현재 또는 미래 시점이어야 합니다';
    }

    setStartDateError('');
    return '';
  };

  /**
   * 종료 날짜/시간 유효성 검사
   * @returns 에러 메시지 (없으면 빈 문자열)
   */
  const validateEndDate = () => {
    // 둘 다 비어있으면 에러 표시 안 함 (초기 상태)
    if (!endDateOnly && !endTime) {
      setEndDateError('');
      return '';
    }

    // 하나만 입력된 경우
    if (!endDateOnly || !endTime) {
      setEndDateError('계약 종료일은 필수입니다');
      return '계약 종료일은 필수입니다';
    }

    // 시작일이 입력되지 않았으면 시작일과의 비교는 생략
    if (!startDateOnly || !startTime) {
      setEndDateError('');
      return '';
    }

    // 시작일과 비교 (날짜 + 시간 모두 고려)
    const startDateTime = new Date(`${startDateOnly}T${startTime}:00:00`);
    const endDateTime = new Date(`${endDateOnly}T${endTime}:00:00`);

    if (endDateTime <= startDateTime) {
      setEndDateError('종료일은 시작일보다 빠를 수 없습니다');
      return '종료일은 시작일보다 빠를 수 없습니다';
    }

    setEndDateError('');
    return '';
  };

  /**
   * 금액 유효성 검사
   * @param value - 검사할 금액 문자열
   * @returns 에러 메시지 (없으면 빈 문자열)
   */
  const validateAmount = (value: string) => {
    if (!value || value.trim() === '') {
      setAmountError('총 계약금액은 필수입니다');
      return '총 계약금액은 필수입니다';
    }

    // 숫자만 추출
    const numbers = value.replace(/,/g, '');

    // 숫자가 아닌 값이 있는지 확인
    if (!/^\d+$/.test(numbers)) {
      setAmountError('올바른 금액을 입력해주세요');
      return '올바른 금액을 입력해주세요';
    }

    const amount = parseInt(numbers);

    if (amount <= 0) {
      setAmountError('총 계약금액은 양수여야 합니다');
      return '총 계약금액은 양수여야 합니다';
    }

    setAmountError('');
    return '';
  };

  // 유효성 검사
  const isTitleValid = title.length > 0 && title.length <= 100;
  const isDescriptionValid = description.length > 0;

  // 에러 상태 헬퍼
  const getTitleError = () => submitted && !isTitleValid;
  const getDescriptionError = () => submitted && !isDescriptionValid;
  const getStartDateError = () => submitted && startDateError !== '';
  const getEndDateError = () => submitted && endDateError !== '';
  // 금액은 첫 입력부터 에러 표시 (단, 빈 값일 때는 에러 미표시)
  const getTotalAmountError = () => {
    if (!totalAmount || totalAmount.trim() === '') {
      return false; // 아직 입력하지 않은 경우 에러 미표시
    }
    return amountError !== '';
  };

  /**
   * 폼 전체의 유효성을 검사
   * @returns 유효성 검사 통과 여부
   */
  const validateForm = () => {
    // 모든 필드 검증 실행
    const startError = validateStartDate();
    const endError = validateEndDate();
    const amountErr = validateAmount(totalAmount);

    return (
      isTitleValid &&
      isDescriptionValid &&
      startError === '' &&
      endError === '' &&
      amountErr === ''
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
              setErrorMessage(data?.message || '입력 값이 올바르지 않습니다. 다시 확인해주세요.');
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
            setErrorMessage(data?.message || '입력 값이 올바르지 않습니다. 다시 확인해주세요.');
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

      {/* 계약명 */}
      <section className="mb-8" id="title">
        <div className="space-y-1 mb-3">
          <label className="block text-[24px] font-bold text-moas-text leading-tight">계약명</label>
          <p className="text-[14px] text-moas-gray-6 leading-snug">계약명은 계약체결 이후 수정이 불가능합니다.</p>
        </div>
        {mode === 'edit' && (
          <p className="mb-20 text-[14px] text-moas-gray-6">계약명은 수정할 수 없습니다.</p>
        )}
        <div className="relative mb-2">
          <Input
            type="text"
            placeholder="계약명을 입력하세요. (최대 100자)"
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
        {/* 제목 에러 메시지 */}
        {getTitleError() && mode !== 'edit' && (
          <p className="mt-2 text-[14px] text-moas-error">계약명은 필수입니다</p>
        )}
      </section>

      {/* 상세 설명 */}
      <section className="mb-8" id="description">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">상세 설명</label>
        <div className="relative">
          <textarea
            placeholder="계약의 주요 조건과 세부 내용을 구체적으로 작성해주세요. &#10;(예: 작업 범위, 일정, 지급 방식, 수정 조건 등)"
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
        </div>
        {/* 설명 에러 메시지 */}
        {getDescriptionError() && (
          <div className="mt-2 flex items-center justify-between">
            <p className="text-[14px] text-moas-error">계약 상세 설명은 필수입니다</p>
          </div>
        )}
      </section>

      {/* 계약 기간 */}
      <section className="mb-8">
        <div className="space-y-1 mb-3">
          <label className="block text-[24px] font-bold text-moas-text leading-tight">계약 기간</label>
          <p className="text-[14px] text-moas-gray-6 leading-snug">시간은 1시간 단위로 선택 가능합니다.</p>
        </div>
        <div className="flex items-start gap-4">
          {/* 시작 날짜와 시간 */}
          <div className="flex flex-1 flex-col" id="startDate">
            <div className="flex gap-2">
              <Input
                type="date"
                value={startDateOnly}
                onChange={(e) => {
                  setStartDateOnly(e.target.value);
                  // 실시간 검증
                  setTimeout(() => {
                    validateStartDate();
                    validateEndDate(); // 종료일도 재검증 (시작일이 변경되면 영향받음)
                  }, 0);
                }}
                min={getMinDate()}
                className={`h-[48px] flex-1 ${
                  getStartDateError()
                    ? 'animate-shake border-2 border-moas-error'
                    : startDateOnly && startTime && !startDateError
                      ? 'border-2 border-moas-state-1'
                      : ''
                }`}
              />
              <select
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  // 실시간 검증
                  setTimeout(() => {
                    validateStartDate();
                    validateEndDate(); // 종료일도 재검증
                  }, 0);
                }}
                className={`h-[48px] rounded-xl border px-3 text-[15px] outline-none transition-all focus:border-moas-main ${
                  getStartDateError()
                    ? 'animate-shake border-2 border-moas-error'
                    : startDateOnly && startTime && !startDateError
                      ? 'border-2 border-moas-state-1'
                      : 'border-moas-gray-3'
                }`}
              >
                <option value="">시간</option>
                {hourOptions.map((hour, index) => {
                  const disabledHours = getDisabledStartHours();
                  return (
                    <option
                      key={hour.value}
                      value={hour.value}
                      disabled={disabledHours[index]}
                    >
                      {hour.label}
                    </option>
                  );
                })}
              </select>
            </div>
            {/* 시작 날짜 에러 메시지 */}
            {getStartDateError() && (
              <p className="mt-2 text-[14px] text-moas-error">{startDateError}</p>
            )}
          </div>

          <span className="mt-3 text-[18px] text-moas-gray-6">-</span>

          {/* 종료 날짜와 시간 */}
          <div className="flex flex-1 flex-col" id="endDate">
            <div className="flex gap-2">
              <Input
                type="date"
                value={endDateOnly}
                onChange={(e) => {
                  setEndDateOnly(e.target.value);
                  // 실시간 검증
                  setTimeout(() => {
                    validateEndDate();
                  }, 0);
                }}
                min={startDateOnly || getMinDate()}
                className={`h-[48px] flex-1 ${
                  getEndDateError()
                    ? 'animate-shake border-2 border-moas-error'
                    : endDateOnly && endTime && !endDateError
                      ? 'border-2 border-moas-state-1'
                      : ''
                }`}
              />
              <select
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  // 실시간 검증
                  setTimeout(() => {
                    validateEndDate();
                  }, 0);
                }}
                className={`h-[48px] rounded-xl border px-3 text-[15px] outline-none transition-all focus:border-moas-main ${
                  getEndDateError()
                    ? 'animate-shake border-2 border-moas-error'
                    : endDateOnly && endTime && !endDateError
                      ? 'border-2 border-moas-state-1'
                      : 'border-moas-gray-3'
                }`}
              >
                <option value="">시간</option>
                {hourOptions.map((hour, index) => {
                  const disabledHours = getDisabledEndHours();
                  return (
                    <option
                      key={hour.value}
                      value={hour.value}
                      disabled={disabledHours[index]}
                    >
                      {hour.label}
                    </option>
                  );
                })}
              </select>
            </div>
            {/* 종료 날짜 에러 메시지 */}
            {getEndDateError() && (
              <p className="mt-2 text-[14px] text-moas-error">{endDateError}</p>
            )}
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
              getTotalAmountError() || invalidInputDetected
                ? 'animate-shake border-moas-error'
                : totalAmount && !amountError
                  ? 'border-moas-state-1'
                  : 'border-moas-gray-3'
            }`}
          />
          {totalAmount && !amountError && !invalidInputDetected && (
            <CheckCircle className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-state-1" />
          )}
          {(getTotalAmountError() || invalidInputDetected) && (
            <XCircle className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-error" />
          )}
        </div>
        {/* 금액 에러 메시지 */}
        {getTotalAmountError() && (
          <p className="mt-2 text-[14px] text-moas-error">{amountError}</p>
        )}
        {/* 비정상 입력 피드백 메시지 */}
        {invalidInputDetected && (
          <p className="mt-2 text-[14px] text-moas-error">숫자만 입력 가능합니다</p>
        )}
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
          {isSubmitting ? (mode === 'edit' ? '계약서 수정 중...' : '계약서 작성 중...') : mode === 'edit' ? '계약서 수정' : '계약서 작성'}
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
