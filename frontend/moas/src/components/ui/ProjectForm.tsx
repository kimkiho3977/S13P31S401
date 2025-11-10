/**
 * ProjectForm Component
 *
 * Description:
 * 프로젝트 등록 및 수정을 위한 재사용 가능한 폼 컴포넌트
 * - mode: 'create' (등록) 또는 'edit' (수정) 모드 지원
 * - 등록 모드: 등록
 * - 수정 모드: 취소, 저장
 */

import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Trash2, ArrowLeft, Sparkles, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ImageCropModal } from '@/components/ui/ImageCropModal';

import imageIcon from '@/assets/icons/image-icon.svg';

import { CATEGORIES, POSITION_CATEGORIES } from '@/constants/categories';
import { PROVINCES, DISTRICTS } from '@/constants/regions';
import { SelectModal } from '@/pages/leader-project-post/components/SelectModal';
import { describeProject, type DescribeProjectRequest } from '@/api/project';
import { getPositionId } from '@/constants/categories';

interface Position {
  id: number;
  category: string;
  position: string;
  budget: string;
  headcount?: string;
}

interface ValidationErrors {
  [key: string]: boolean;
}

type ModalType = 'category' | 'position' | 'province' | 'district' | null;

interface ProjectFormProps {
  mode: 'create' | 'edit';
  initialData?: {
    title?: string;
    summary?: string;
    description?: string;
    startDate?: string;
    endDate?: string;
    deadline?: string;
    locationType?: 'online' | 'offline';
    province?: string;
    district?: string;
    positions?: Position[];
    thumbnail?: File | null;
  };
  onSubmit: (data: {
    title: string;
    summary: string;
    description: string;
    startDate: string;
    endDate: string;
    deadline: string;
    locationType: 'online' | 'offline';
    province: string;
    district: string;
    positions: Position[];
    thumbnail: File | null;
  }) => void;
  onCancel?: () => void;
}

export function ProjectForm({ mode, initialData, onSubmit, onCancel }: ProjectFormProps) {
  const navigate = useNavigate();

  // 상태 관리
  const [title, setTitle] = useState(initialData?.title || '');
  const [summary, setSummary] = useState(initialData?.summary || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [startDate, setStartDate] = useState(initialData?.startDate || '');
  const [endDate, setEndDate] = useState(initialData?.endDate || '');
  const [deadline, setDeadline] = useState(initialData?.deadline || '');
  const [locationType, setLocationType] = useState<'online' | 'offline'>(
    initialData?.locationType || 'online',
  );
  const [province, setProvince] = useState(initialData?.province || '');
  const [district, setDistrict] = useState(initialData?.district || '');
  const [thumbnail, setThumbnail] = useState<File | null>(initialData?.thumbnail || null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [originalImageSrc, setOriginalImageSrc] = useState<string | null>(null);
  const [showCropModal, setShowCropModal] = useState(false);
  const [positions, setPositions] = useState<Position[]>(
    initialData?.positions || [{ id: 1, category: '', position: '', budget: '' }],
  );
  const [submitted, setSubmitted] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  // 모달 상태
  const [openModal, setOpenModal] = useState<ModalType>(null);
  const [activePositionId, setActivePositionId] = useState<number | null>(null);

  // AI assistant 상태
  const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);

  // 선택된 시/도에 따른 구/군 목록
  const availableDistricts = useMemo(() => {
    const selectedProvince = PROVINCES.find((p) => p.name === province);
    if (!selectedProvince) return [];
    return DISTRICTS[selectedProvince.code] || [];
  }, [province]);

  // 카테고리 목록 (중복 제거)
  const categoryOptions = useMemo(() => {
    const categoryMap = new Map<number, string>();
    Object.entries(CATEGORIES).forEach(([_, categoryName]) => {
      // 카테고리 ID 찾기
      const categoryId = Object.entries(CATEGORIES).find(
        ([__, name]) => name === categoryName,
      )?.[0];
      if (categoryId) {
        categoryMap.set(Number(categoryId), categoryName);
      }
    });
    return Array.from(categoryMap.values());
  }, []);

  // 선택된 카테고리에 따른 포지션 목록
  const getAvailablePositions = (category: string) => {
    // 카테고리명에 해당하는 모든 포지션 찾기
    const categoryId = Object.entries(CATEGORIES).find(([_, name]) => name === category)?.[0];
    if (!categoryId) return [];

    // 해당 카테고리의 모든 포지션 찾기
    const positions: string[] = [];
    Object.entries(POSITION_CATEGORIES).forEach(([posId, posName]) => {
      const posIdNum = Number(posId);
      // 카테고리 ID 범위로 필터링
      if (categoryId === '1' && posIdNum >= 1 && posIdNum <= 4) {
        positions.push(posName);
      } else if (categoryId === '2' && posIdNum >= 5 && posIdNum <= 9) {
        positions.push(posName);
      } else if (categoryId === '3' && posIdNum >= 10 && posIdNum <= 14) {
        positions.push(posName);
      } else if (categoryId === '4' && posIdNum === 15) {
        positions.push(posName);
      }
    });
    return positions;
  };

  // 포지션 추가
  const handleAddPosition = () => {
    setPositions([...positions, { id: Date.now(), category: '', position: '', budget: '' }]);
  };

  // 포지션 삭제
  const handleRemovePosition = (id: number) => {
    if (positions.length > 1) {
      setPositions(positions.filter((p) => p.id !== id));
    }
  };

  // 포지션 변경
  const handlePositionChange = (id: number, field: keyof Position, value: string) => {
    setPositions(
      positions.map((p) => {
        if (p.id === id) {
          // 카테고리 변경 시 포지션 초기화
          if (field === 'category') {
            return { ...p, category: value, position: '' };
          }
          return { ...p, [field]: value };
        }
        return p;
      }),
    );
  };

  /**
   * 예산 입력값에 천 단위 콤마를 추가
   * @param value - 사용자 입력 문자열
   * @returns 콤마가 추가된 숫자 문자열
   */
  const formatBudget = (value: string) => {
    const numbers = value.replace(/[^\d]/g, '');
    return numbers.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // 예산 변경 핸들러
  const handleBudgetChange = (id: number, value: string) => {
    const formatted = formatBudget(value);
    handlePositionChange(id, 'budget', formatted);
  };

  // 썸네일 파일 선택 (크롭 모달 열기)
  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // 원본 이미지를 읽어서 크롭 모달에 표시
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImageSrc(reader.result as string);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
    }
    // input 값 초기화 (같은 파일을 다시 선택할 수 있도록)
    e.target.value = '';
  };

  // 크롭 완료
  const handleCropComplete = (croppedImage: Blob) => {
    // Blob을 File로 변환
    const file = new File([croppedImage], 'thumbnail.jpg', { type: 'image/jpeg' });
    setThumbnail(file);

    // 미리보기 생성
    const reader = new FileReader();
    reader.onloadend = () => {
      setThumbnailPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    setShowCropModal(false);
    setOriginalImageSrc(null);
  };

  // 크롭 취소
  const handleCropCancel = () => {
    setShowCropModal(false);
    setOriginalImageSrc(null);
  };

  // 뒤로가기 핸들러
  const handleBack = () => {
    if (mode === 'edit' && onCancel) {
      onCancel();
    } else {
      navigate(-1);
    }
  };

  // 시/도 변경 시 구/군 초기화
  const handleProvinceChange = (value: string) => {
    setProvince(value);
    setDistrict('');
  };

  // 모달 열기
  const openCategoryModal = (positionId: number) => {
    setActivePositionId(positionId);
    setOpenModal('category');
  };

  const openPositionModal = (positionId: number) => {
    setActivePositionId(positionId);
    setOpenModal('position');
  };

  const openProvinceModal = () => {
    setOpenModal('province');
  };

  const openDistrictModal = () => {
    setOpenModal('district');
  };

  // 모달에서 선택
  const handleModalSelect = (value: string) => {
    if (openModal === 'category' && activePositionId) {
      handlePositionChange(activePositionId, 'category', value);
    } else if (openModal === 'position' && activePositionId) {
      handlePositionChange(activePositionId, 'position', value);
    } else if (openModal === 'province') {
      handleProvinceChange(value);
    } else if (openModal === 'district') {
      setDistrict(value);
    }
  };

  /**
   * 폼 전체의 유효성을 검사
   * @returns 유효성 검사 통과 여부
   */
  const validateForm = () => {
    const errors: ValidationErrors = {};

    // 포지션 검사
    positions.forEach((position, index) => {
      if (!position.category) errors[`position-${index}-category`] = true;
      if (!position.position) errors[`position-${index}-position`] = true;
      if (!position.budget) errors[`position-${index}-budget`] = true;
    });

    // 제목 검사
    if (!title || title.length > 30) errors.title = true;

    // 요약 검사
    if (!summary || summary.length > 100) errors.summary = true;

    // 설명 검사
    if (!description || description.length > 10000) errors.description = true;

    // 프로젝트 기간 검사
    if (!startDate) errors.startDate = true;
    if (!endDate) errors.endDate = true;

    // 모집 마감일 검사
    if (!deadline) errors.deadline = true;

    // 오프라인일 경우 지역 검사
    if (locationType === 'offline') {
      if (!province) errors.province = true;
      if (!district) errors.district = true;
    }

    // 대표 이미지 검사
    if (!thumbnail) errors.thumbnail = true;

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  /**
   * 폼 제출 처리 및 유효성 검사 실패 시 에러 필드로 스크롤
   */
  const handleFormSubmit = () => {
    setSubmitted(true);

    if (!validateForm()) {
      // 유효성 검사 실패 시 첫 번째 에러로 스크롤
      const firstError = Object.keys(validationErrors)[0];
      const element = document.getElementById(firstError);
      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    onSubmit({
      title,
      summary,
      description,
      startDate,
      endDate,
      deadline,
      locationType,
      province,
      district,
      positions,
      thumbnail,
    });
  };

  // 유효성 검사 헬퍼
  const isTitleValid = title.length > 0 && title.length <= 30;
  const isSummaryValid = summary.length > 0 && summary.length <= 100;
  const isDescriptionValid = description.length > 0 && description.length <= 10000;

  // 에러 상태 헬퍼
  const getTitleError = () => submitted && !isTitleValid;
  const getSummaryError = () => submitted && !isSummaryValid;
  const getDescriptionError = () => submitted && !isDescriptionValid;

  /**
   * AI assistant를 사용하여 프로젝트 설명 자동 생성
   */
  const handleGenerateDescription = async () => {
    // 필수 필드 검증
    if (!title.trim()) {
      alert('제목을 먼저 입력해주세요.');
      return;
    }
    if (!summary.trim()) {
      alert('요약을 먼저 입력해주세요.');
      return;
    }
    if (!startDate) {
      alert('프로젝트 시작일을 먼저 선택해주세요.');
      return;
    }
    if (!endDate) {
      alert('프로젝트 종료일을 먼저 선택해주세요.');
      return;
    }

    setIsGeneratingDescription(true);

    try {
      // 날짜를 ISO 8601 형식으로 변환 (LocalDateTime)
      const formatLocalDateTime = (dateString: string): string => {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}T00:00:00`;
      };

      const startAt = formatLocalDateTime(startDate);
      const endAt = formatLocalDateTime(endDate);

      // positions 변환
      const requestPositions = positions
        .filter((p) => p.position && p.budget)
        .map((p) => {
          const positionId = getPositionId(p.position);
          if (!positionId) return null;

          // 예산에서 콤마 제거하고 숫자로 변환
          const budget = p.budget ? parseInt(p.budget.replace(/,/g, ''), 10) : undefined;

          return {
            positionId,
            budget: budget && budget > 0 ? budget : undefined,
          };
        })
        .filter((p) => p !== null) as Array<{ positionId: number; budget?: number }>;

      // 카테고리는 첫 번째 포지션의 카테고리 사용
      const category = positions.length > 0 ? positions[0].category : undefined;

      // districtCode: 오프라인일 경우 district code 사용
      let districtCode: string | undefined;
      if (locationType === 'offline' && province && district) {
        const selectedProvince = PROVINCES.find((p) => p.name === province);
        if (selectedProvince) {
          const selectedDistrict = DISTRICTS[selectedProvince.code]?.find(
            (d) => d.name === district,
          );
          if (selectedDistrict) {
            districtCode = selectedDistrict.code;
          }
        }
      }

      // applyDeadline 변환
      const applyDeadline = deadline ? formatLocalDateTime(deadline) : undefined;

      const requestData: DescribeProjectRequest = {
        title: title.trim(),
        summary: summary.trim(),
        startAt,
        endAt,
        ...(districtCode && { districtCode }),
        ...(requestPositions.length > 0 && { positions: requestPositions }),
        ...(category && { category }),
        ...(applyDeadline && { applyDeadline }),
      };

      const response = await describeProject(requestData);
      setDescription(response.description);
    } catch (error: any) {
      console.error('AI 설명 생성 실패:', error);
      alert(error.response?.data?.message || '설명 생성에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsGeneratingDescription(false);
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-[1200px] px-8 font-pretendard">
      {/* 헤더 */}
      <div className="mb-8 flex items-start gap-4">
        <button
          onClick={handleBack}
          className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-moas-gray-1"
        >
          <ArrowLeft className="h-6 w-6 text-moas-text" />
        </button>
        <div>
          <h1 className="mb-2 text-[32px] font-bold leading-none text-moas-text">
            {mode === 'create' ? '프로젝트 등록' : '프로젝트 수정'}
          </h1>
          <p className="text-[16px] font-medium text-moas-gray-6">
            {mode === 'create'
              ? '새로운 프로젝트를 등록하고 함께할 아티스트를 찾아보세요.'
              : '프로젝트 정보를 수정하세요.'}
          </p>
        </div>
      </div>

      {/* 모집 포지션 */}
      <section className="mb-8">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">모집 포지션</label>
        <p className="mb-6 text-[16px] font-medium text-moas-gray-6">
          최소 1개 이상의 포지션을 등록해야 합니다.
        </p>

        {positions.map((position, index) => (
          <div key={position.id} className="mb-6">
            <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-4">
              {/* 분야 */}
              <div id={`position-${index}-category`}>
                <label className="mb-2 block text-[16px] font-semibold text-moas-text">분야</label>
                <button
                  type="button"
                  onClick={() => openCategoryModal(position.id)}
                  className={`h-[48px] w-full rounded-xl border bg-white px-4 text-left text-[15px] transition-all ${
                    submitted && !position.category
                      ? 'animate-shake border-2 border-moas-error'
                      : submitted && position.category
                        ? 'border-2 border-moas-state-1'
                        : 'border border-moas-gray-3 hover:border-moas-gray-4'
                  } ${!position.category ? 'text-moas-gray-5' : 'text-moas-text'}`}
                >
                  {position.category || '분야 선택'}
                </button>
              </div>

              {/* 포지션 */}
              <div id={`position-${index}-position`}>
                <label className="mb-2 block text-[16px] font-semibold text-moas-text">
                  포지션
                </label>
                <button
                  type="button"
                  onClick={() => openPositionModal(position.id)}
                  disabled={!position.category}
                  className={`h-[48px] w-full rounded-xl border bg-white px-4 text-left text-[15px] transition-all disabled:bg-moas-gray-1 disabled:text-moas-gray-5 ${
                    submitted && !position.position
                      ? 'animate-shake border-2 border-moas-error'
                      : submitted && position.position
                        ? 'border-2 border-moas-state-1'
                        : 'border border-moas-gray-3 hover:border-moas-gray-4'
                  } ${!position.position ? 'text-moas-gray-5' : 'text-moas-text'}`}
                >
                  {position.position || '포지션 선택'}
                </button>
              </div>

              {/* 예산 */}
              <div id={`position-${index}-budget`}>
                <label className="mb-2 block text-[16px] font-semibold text-moas-text">예산</label>
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="예산 (원)"
                    value={position.budget}
                    onChange={(e) => handleBudgetChange(position.id, e.target.value)}
                    className={`h-[48px] ${
                      submitted && !position.budget
                        ? 'animate-shake border-2 border-moas-error'
                        : submitted && position.budget
                          ? 'border-2 border-moas-state-1'
                          : ''
                    }`}
                  />
                  {submitted && position.budget && (
                    <CheckCircle className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-state-1" />
                  )}
                  {submitted && !position.budget && (
                    <XCircle className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-error" />
                  )}
                </div>
              </div>

              {/* 삭제 버튼 */}
              {positions.length > 1 && (
                <div className="flex items-end pb-[2px]">
                  <button
                    type="button"
                    onClick={() => handleRemovePosition(position.id)}
                    className="flex h-[48px] w-[48px] items-center justify-center rounded-xl transition-colors hover:bg-moas-gray-1"
                  >
                    <Trash2 className="h-5 w-5 text-moas-gray-6" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* 포지션 추가 버튼 */}
        <button
          type="button"
          onClick={handleAddPosition}
          className="flex h-[64px] w-full items-center justify-center rounded-xl border-2 border-dashed border-moas-gray-3 text-[16px] font-normal text-moas-gray-4 transition-colors hover:border-moas-gray-4 hover:text-moas-gray-5"
        >
          + 포지션 추가
        </button>
      </section>

      {/* 제목 */}
      <section className="mb-8" id="title">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">제목</label>
        <div className="relative">
          <Input
            type="text"
            placeholder="프로젝트 제목을 입력하세요 (최대 30자)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`h-[56px] border-2 ${
              getTitleError()
                ? 'animate-shake border-moas-error'
                : submitted && isTitleValid
                  ? 'border-moas-state-1'
                  : 'border-moas-gray-3'
            }`}
            maxLength={30}
          />
          {submitted && isTitleValid && (
            <CheckCircle className="absolute right-13 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-state-1" />
          )}
          {getTitleError() && (
            <XCircle className="absolute right-13 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-error" />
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
            {title.length}/30
          </span>
        </div>
      </section>

      {/* 요약 */}
      <section className="mb-8" id="summary">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">요약</label>
        <div className="relative">
          <Input
            type="text"
            placeholder="프로젝트를 한 줄로 요약해주세요 (최대 100자)"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className={`h-[56px] border-2 ${
              getSummaryError()
                ? 'animate-shake border-moas-error'
                : submitted && isSummaryValid
                  ? 'border-moas-state-1'
                  : 'border-moas-gray-3'
            }`}
            maxLength={100}
          />
          {submitted && isSummaryValid && (
            <CheckCircle className="absolute right-14 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-state-1" />
          )}
          {getSummaryError() && (
            <XCircle className="absolute right-14 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-error" />
          )}
          <span
            className={`absolute right-4 top-1/2 -translate-y-1/2 text-[14px] ${
              getSummaryError()
                ? 'text-moas-error'
                : submitted && isSummaryValid
                  ? 'text-moas-state-1'
                  : 'text-moas-gray-5'
            }`}
          >
            {summary.length}/100
          </span>
        </div>
      </section>

      {/* 설명 */}
      <section className="mb-8" id="description">
        <div className="mb-2 flex items-center justify-between">
          <label className="block text-[24px] font-bold text-moas-text">설명</label>
          <button
            type="button"
            onClick={handleGenerateDescription}
            disabled={
              isGeneratingDescription || !title.trim() || !summary.trim() || !startDate || !endDate
            }
            className={`relative flex items-center gap-2 rounded-lg border px-4 py-2 text-[14px] font-medium transition-all duration-200 overflow-hidden ${
              isGeneratingDescription || !title.trim() || !summary.trim() || !startDate || !endDate
                ? 'border-moas-gray-3 bg-white text-moas-gray-5 cursor-not-allowed opacity-50 hover:border-moas-gray-3 hover:bg-white'
                : 'border-moas-main bg-moas-main text-white cursor-pointer hover:bg-moas-main/90 hover:border-moas-main/90 hover:scale-105 hover:shadow-lg hover:shadow-moas-main/50 active:scale-100'
            }`}
          >
            {/* 홀로그램 효과 - 활성화 상태일 때만 표시 */}
            {!isGeneratingDescription && title.trim() && summary.trim() && startDate && endDate && (
              <>
                <div className="hologram-rainbow" />
                <div className="hologram-effect" />
              </>
            )}
            <span className="relative z-10 flex items-center gap-2">
              {isGeneratingDescription ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>생성 중...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>AI로 설명 작성</span>
                </>
              )}
            </span>
          </button>
        </div>
        <div className="relative">
          <textarea
            placeholder="프로젝트 내용 자세한 설명을 작성해주세요 (최대 10000자)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`h-[200px] w-full resize-none rounded-xl border-2 px-4 py-3 text-[15px] outline-none transition-all focus:border-moas-main ${
              getDescriptionError()
                ? 'animate-shake border-moas-error'
                : submitted && isDescriptionValid
                  ? 'border-moas-state-1'
                  : 'border-moas-gray-3'
            }`}
            maxLength={10000}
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
            {description.length}/10000
          </span>
        </div>
      </section>

      {/* 프로젝트 기간 */}
      <section className="mb-8">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">프로젝트 기간</label>
        <div className="flex items-center gap-4">
          <div className="relative flex-1" id="startDate">
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={`h-[48px] ${
                submitted && !startDate
                  ? 'animate-shake border-2 border-moas-error'
                  : submitted && startDate
                    ? 'border-2 border-moas-state-1'
                    : ''
              }`}
            />
          </div>
          <span className="text-[18px] text-moas-gray-6">-</span>
          <div className="relative flex-1" id="endDate">
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={`h-[48px] ${
                submitted && !endDate
                  ? 'animate-shake border-2 border-moas-error'
                  : submitted && endDate
                    ? 'border-2 border-moas-state-1'
                    : ''
              }`}
            />
          </div>
        </div>
      </section>

      {/* 모집 마감일 */}
      <section className="mb-8" id="deadline">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">모집 마감일</label>
        <div className="relative">
          <Input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className={`h-[48px] ${
              submitted && !deadline
                ? 'animate-shake border-2 border-moas-error'
                : submitted && deadline
                  ? 'border-2 border-moas-state-1'
                  : ''
            }`}
          />
        </div>
      </section>

      {/* 장소 */}
      <section className="mb-8">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">장소</label>
        <div className="mb-4 flex gap-3">
          <button
            type="button"
            onClick={() => setLocationType('online')}
            className={`h-[48px] flex-1 rounded-xl border-2 text-[16px] font-medium transition-all ${
              locationType === 'online'
                ? 'border-moas-main bg-moas-main text-moas-text'
                : 'border-moas-gray-3 bg-white text-moas-gray-6 hover:border-moas-gray-4'
            }`}
          >
            온라인
          </button>
          <button
            type="button"
            onClick={() => setLocationType('offline')}
            className={`h-[48px] flex-1 rounded-xl border-2 text-[16px] font-medium transition-all ${
              locationType === 'offline'
                ? 'border-moas-main bg-moas-main text-moas-text'
                : 'border-moas-gray-3 bg-white text-moas-gray-6 hover:border-moas-gray-4'
            }`}
          >
            오프라인
          </button>
        </div>
      </section>

      {/* 시/도 */}
      {locationType === 'offline' && (
        <section className="mb-8">
          <label className="mb-2 block text-[24px] font-bold text-moas-text">시/도</label>
          <div className="grid grid-cols-2 gap-4">
            <div id="province">
              <button
                type="button"
                onClick={openProvinceModal}
                className={`h-[48px] w-full rounded-xl border bg-white px-4 text-left text-[15px] transition-all ${
                  submitted && !province
                    ? 'animate-shake border-2 border-moas-error'
                    : submitted && province
                      ? 'border-2 border-moas-state-1'
                      : 'border border-moas-gray-3 hover:border-moas-gray-4'
                } ${!province ? 'text-moas-gray-5' : 'text-moas-text'}`}
              >
                {province || '시/도를 선택하세요'}
              </button>
            </div>
            <div id="district">
              <button
                type="button"
                onClick={openDistrictModal}
                disabled={!province}
                className={`h-[48px] w-full rounded-xl border bg-white px-4 text-left text-[15px] transition-all disabled:bg-moas-gray-1 disabled:text-moas-gray-5 ${
                  submitted && !district
                    ? 'animate-shake border-2 border-moas-error'
                    : submitted && district
                      ? 'border-2 border-moas-state-1'
                      : 'border border-moas-gray-3 hover:border-moas-gray-4'
                } ${!district ? 'text-moas-gray-5' : 'text-moas-text'}`}
              >
                {district || '구/군을 선택하세요'}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 대표 이미지 */}
      <section className="mb-8" id="thumbnail">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">대표 이미지</label>
        <p className="mb-4 text-[14px] text-moas-gray-6">이미지는 4:3 비율로 크롭됩니다.</p>
        {thumbnailPreview ? (
          <div className="space-y-4">
            <div
              className="relative mx-auto max-w-[600px] overflow-hidden rounded-xl"
              style={{ aspectRatio: '4/3' }}
            >
              <img
                src={thumbnailPreview}
                alt="썸네일 미리보기"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="mx-auto flex max-w-[600px] items-center justify-between rounded-xl border border-moas-gray-3 bg-white px-4 py-3">
              <p className="text-[14px] font-medium text-moas-text">{thumbnail?.name}</p>
              <Button
                onClick={() => document.getElementById('thumbnail-upload')?.click()}
                className="h-[36px] rounded-lg bg-moas-gray-3 px-4 text-[14px] font-medium text-moas-text hover:bg-moas-gray-4"
              >
                변경하기
              </Button>
            </div>
          </div>
        ) : (
          <div
            className={`flex h-[200px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors hover:border-moas-gray-4 ${
              submitted && !thumbnail
                ? 'animate-shake border-moas-error'
                : submitted && thumbnail
                  ? 'border-moas-state-1'
                  : 'border-moas-gray-3'
            }`}
            onClick={() => document.getElementById('thumbnail-upload')?.click()}
          >
            <img src={imageIcon} alt="이미지 업로드" className="mb-4 h-16 w-16 opacity-40" />
            <p className="mb-2 text-[16px] font-medium text-moas-gray-6">
              클릭하거나 파일을 드래그해서 업로드하세요
            </p>
            <p className="text-[14px] text-moas-gray-5">JPG, PNG 파일만 업로드 가능 (최대 10MB)</p>
          </div>
        )}
        <input
          id="thumbnail-upload"
          type="file"
          accept="image/jpeg,image/png"
          onChange={handleThumbnailChange}
          className="hidden"
        />
      </section>

      {/* 버튼 영역 */}
      <div className="flex justify-center gap-4">
        {mode === 'edit' && onCancel && (
          <Button
            onClick={onCancel}
            className="h-[56px] w-[200px] rounded-xl bg-moas-gray-3 text-[18px] font-bold text-moas-text hover:bg-moas-gray-4"
          >
            취소
          </Button>
        )}
        <Button
          onClick={handleFormSubmit}
          className="h-[56px] w-[200px] rounded-xl bg-moas-main text-[18px] font-bold text-moas-text hover:bg-moas-main/90"
        >
          {mode === 'create' ? '등록' : '저장'}
        </Button>
      </div>

      {/* Select Modal */}
      {openModal === 'category' && activePositionId && (
        <SelectModal
          title="분야 선택"
          options={categoryOptions}
          selectedValue={positions.find((p) => p.id === activePositionId)?.category || ''}
          onSelect={handleModalSelect}
          onClose={() => setOpenModal(null)}
        />
      )}

      {openModal === 'position' && activePositionId && (
        <SelectModal
          title="포지션 선택"
          options={getAvailablePositions(
            positions.find((p) => p.id === activePositionId)?.category || '',
          )}
          selectedValue={positions.find((p) => p.id === activePositionId)?.position || ''}
          onSelect={handleModalSelect}
          onClose={() => setOpenModal(null)}
        />
      )}

      {openModal === 'province' && (
        <SelectModal
          title="시/도 선택"
          options={PROVINCES.map((p) => p.name)}
          selectedValue={province}
          onSelect={handleModalSelect}
          onClose={() => setOpenModal(null)}
        />
      )}

      {openModal === 'district' && (
        <SelectModal
          title="구/군 선택"
          options={availableDistricts.map((d) => d.name)}
          selectedValue={district}
          onSelect={handleModalSelect}
          onClose={() => setOpenModal(null)}
        />
      )}

      {/* Image Crop Modal */}
      {showCropModal && originalImageSrc && (
        <ImageCropModal
          imageSrc={originalImageSrc}
          onComplete={handleCropComplete}
          onCancel={handleCropCancel}
        />
      )}
    </div>
  );
}
