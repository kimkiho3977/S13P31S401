// src/pages/leader/LeaderProjectPost.tsx
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Trash2 } from 'lucide-react';
import imageIcon from '@/assets/icons/image-icon.svg';

interface Position {
  id: number;
  category: string;
  position: string;
  budget: string;
  headcount: string;
}

function LeaderProjectPost() {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [locationType, setLocationType] = useState<'online' | 'offline'>('online');
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [positions, setPositions] = useState<Position[]>([
    { id: 1, category: '', position: '', budget: '', headcount: '' },
  ]);

  const handleAddPosition = () => {
    setPositions([
      ...positions,
      { id: Date.now(), category: '', position: '', budget: '', headcount: '' },
    ]);
  };

  const handleRemovePosition = (id: number) => {
    if (positions.length > 1) {
      setPositions(positions.filter((p) => p.id !== id));
    }
  };

  const handlePositionChange = (id: number, field: keyof Position, value: string) => {
    setPositions(positions.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setThumbnail(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    // TODO: API 호출
    console.log('제출:', {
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

  // 유효성 검사
  const isSummaryValid = summary.length > 0 && summary.length <= 100;
  const isDescriptionValid = description.length > 0 && description.length <= 10000;
  const titleError = title.length > 30;
  const summaryError = summary.length > 100;
  const descriptionError = description.length > 10000;

  return (
    <div className="mx-auto min-h-screen max-w-[800px] px-8 py-16 font-pretendard">
      {/* 헤더 */}
      <div className="mb-12">
        <h1 className="mb-3 text-[48px] font-bold leading-none text-moas-text">프로젝트 등록</h1>
        <p className="text-[18px] font-medium leading-relaxed text-moas-gray-6">
          새로운 프로젝트를 등록하고 함께할 아티스트를 찾아보세요.
        </p>
      </div>

      {/* 모집 포지션 */}
      <section className="mb-12">
        <h2 className="mb-2 text-[32px] font-bold leading-none text-moas-text">모집 포지션</h2>
        <p className="mb-6 text-[16px] font-medium text-moas-gray-6">
          최소 1개 이상의 포지션을 등록해야 합니다.
        </p>

        {positions.map((position, index) => (
          <div key={position.id} className="mb-6">
            <div className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-4">
              {/* 분야 */}
              <div>
                <label className="mb-2 block text-[16px] font-semibold text-moas-text">분야</label>
                <select
                  value={position.category}
                  onChange={(e) => handlePositionChange(position.id, 'category', e.target.value)}
                  className="h-[48px] w-full rounded-xl border border-moas-gray-3 bg-white px-4 text-[15px] outline-none transition-all focus:border-2 focus:border-moas-main"
                >
                  <option value="">분야 선택</option>
                  <option value="개발">개발</option>
                  <option value="디자인">디자인</option>
                  <option value="기획">기획</option>
                </select>
              </div>

              {/* 포지션 */}
              <div>
                <label className="mb-2 block text-[16px] font-semibold text-moas-text">
                  포지션
                </label>
                <select
                  value={position.position}
                  onChange={(e) => handlePositionChange(position.id, 'position', e.target.value)}
                  className="h-[48px] w-full rounded-xl border border-moas-gray-3 bg-white px-4 text-[15px] outline-none transition-all focus:border-2 focus:border-moas-main"
                >
                  <option value="">포지션 선택</option>
                  <option value="프론트엔드">프론트엔드</option>
                  <option value="백엔드">백엔드</option>
                  <option value="UI/UX">UI/UX</option>
                </select>
              </div>

              {/* 예산 */}
              <div>
                <label className="mb-2 block text-[16px] font-semibold text-moas-text">예산</label>
                <Input
                  type="text"
                  placeholder="예산 (원)"
                  value={position.budget}
                  onChange={(e) => handlePositionChange(position.id, 'budget', e.target.value)}
                  className="h-[48px]"
                />
              </div>

              {/* 모집 인원 */}
              <div>
                <label className="mb-2 block text-[16px] font-semibold text-moas-text">
                  모집 인원
                </label>
                <Input
                  type="text"
                  placeholder="모집 인원 (명)"
                  value={position.headcount}
                  onChange={(e) => handlePositionChange(position.id, 'headcount', e.target.value)}
                  className="h-[48px]"
                />
              </div>

              {/* 삭제 버튼 */}
              {positions.length > 1 && (
                <div className="flex items-end pb-[2px]">
                  <button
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
          onClick={handleAddPosition}
          className="flex h-[64px] w-full items-center justify-center rounded-xl border-2 border-dashed border-moas-gray-3 text-[16px] font-normal text-moas-gray-4 transition-colors hover:border-moas-gray-4 hover:text-moas-gray-5"
          style={{ strokeDasharray: '5 5' }}
        >
          + 포지션 추가
        </button>
      </section>

      {/* 제목 */}
      <section className="mb-8">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">제목</label>
        <div className="relative">
          <Input
            type="text"
            placeholder="프로젝트 제목을 입력하세요 (최대 30자)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`h-[56px] border-2 ${titleError ? 'border-moas-error' : 'border-moas-black'}`}
            maxLength={30}
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[14px] text-moas-gray-5">
            {title.length}/30
          </span>
        </div>
      </section>

      {/* 요약 */}
      <section className="mb-8">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">요약</label>
        <div className="relative">
          <Input
            type="text"
            placeholder="프로젝트를 한 줄로 요약해주세요 (최대 100자)"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className={`h-[56px] border-2 ${
              isSummaryValid && summary.length > 0
                ? 'border-moas-state-1'
                : summaryError
                  ? 'border-moas-error'
                  : 'border-moas-gray-3'
            }`}
            maxLength={100}
          />
          {isSummaryValid && summary.length > 0 && (
            <CheckCircle className="absolute right-12 top-1/2 h-5 w-5 -translate-y-1/2 text-moas-state-1" />
          )}
          <span
            className={`absolute right-4 top-1/2 -translate-y-1/2 text-[14px] ${
              isSummaryValid && summary.length > 0 ? 'text-moas-state-1' : 'text-moas-gray-5'
            }`}
          >
            {summary.length}/100
          </span>
        </div>
      </section>

      {/* 설명 */}
      <section className="mb-8">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">설명</label>
        <div className="relative">
          <textarea
            placeholder="프로젝트 내용 자세한 설명을 작성해주세요 (최대 10000자)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`h-[200px] w-full resize-none rounded-xl border-2 px-4 py-3 text-[15px] outline-none transition-all focus:border-moas-main ${
              descriptionError ? 'border-moas-error' : 'border-moas-gray-3'
            }`}
            maxLength={10000}
          />
          {descriptionError && (
            <XCircle className="absolute right-12 top-4 h-5 w-5 text-moas-error" />
          )}
          <span
            className={`absolute bottom-4 right-4 text-[14px] ${
              descriptionError ? 'text-moas-error' : 'text-moas-gray-5'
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
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-[48px] flex-1"
            placeholder="연도 - 월 - 일"
          />
          <span className="text-[18px] text-moas-gray-6">-</span>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="h-[48px] flex-1"
            placeholder="연도 - 월 - 일"
          />
        </div>
      </section>

      {/* 모집 마감일 */}
      <section className="mb-8">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">모집 마감일</label>
        <Input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="h-[48px]"
          placeholder="연도 - 월 - 일"
        />
      </section>

      {/* 장소 */}
      <section className="mb-8">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">장소</label>
        <div className="mb-4 flex gap-3">
          <button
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
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="h-[48px] w-full rounded-xl border border-moas-gray-3 bg-white px-4 text-[15px] outline-none transition-all focus:border-2 focus:border-moas-main"
            >
              <option value="">시/도를 선택하세요</option>
              <option value="서울">서울특별시</option>
              <option value="경기">경기도</option>
              <option value="부산">부산광역시</option>
            </select>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="h-[48px] w-full rounded-xl border border-moas-gray-3 bg-white px-4 text-[15px] outline-none transition-all focus:border-2 focus:border-moas-main"
            >
              <option value="">구/군을 선택하세요</option>
              <option value="강남구">강남구</option>
              <option value="서초구">서초구</option>
              <option value="송파구">송파구</option>
            </select>
          </div>
        </section>
      )}

      {/* 대표 이미지 */}
      <section className="mb-12">
        <label className="mb-2 block text-[24px] font-bold text-moas-text">대표 이미지</label>
        <div
          className="flex h-[200px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-moas-gray-3 transition-colors hover:border-moas-gray-4"
          style={{ strokeDasharray: '5 5' }}
          onClick={() => document.getElementById('thumbnail-upload')?.click()}
        >
          <img src={imageIcon} alt="이미지 업로드" className="mb-4 h-16 w-16 opacity-40" />
          <p className="mb-2 text-[16px] font-medium text-moas-gray-6">
            클릭하거나 파일을 드래그해서 업로드하세요
          </p>
          <p className="text-[14px] text-moas-gray-5">JPG, PNG 파일만 업로드 가능 (최대 10MB)</p>
          <input
            id="thumbnail-upload"
            type="file"
            accept="image/jpeg,image/png"
            onChange={handleThumbnailChange}
            className="hidden"
          />
          {thumbnail && (
            <p className="mt-3 text-[14px] font-medium text-moas-main">{thumbnail.name}</p>
          )}
        </div>
      </section>

      {/* 등록하기 버튼 */}
      <div className="flex justify-center">
        <Button
          onClick={handleSubmit}
          className="h-[56px] w-[200px] rounded-xl bg-moas-main text-[18px] font-bold text-moas-text hover:bg-moas-main/90"
        >
          등록하기
        </Button>
      </div>
    </div>
  );
}

export default LeaderProjectPost;