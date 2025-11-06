// src/pages/portfolio/portfolio-editor/PortfolioEditor.tsx
import { Loader2 } from 'lucide-react';
import { POSITION_CATEGORIES } from '@/constants/categories';
import { usePortfolioEditor } from '../../../hooks/usePortfolioEditor';
import {
  PageHeader,
  CategoryModal,
  ThumbnailUploadSection,
  ImageUploadSection,
  FileUploadSection,
  FileSizeIndicator,
} from './PortfolioEditorComponents';

export default function PortfolioEditor() {
  const {
    // 상태
    showCategoryModal,
    selectedCategory,
    tempCategory,
    title,
    content,
    thumbnail,
    images,
    otherFiles,
    isSubmitting,
    submitError,
    isFormValid,

    // 상태 업데이트
    setShowCategoryModal,
    setTempCategory,
    setTitle,
    setContent,

    // 핸들러
    handleCategoryApply,
    openCategoryModal,
    handleThumbnailUpload,
    removeThumbnail,
    handleImageUpload,
    handleOtherFileUpload,
    removeImage,
    removeOtherFile,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleSubmit,

    // 유틸리티
    getTotalFileSize,
    formatFileSize,
    MAX_FILE_SIZE,
    MAX_IMAGE_COUNT,
  } = usePortfolioEditor();

  return (
    <div className="max-w-5xl mx-auto p-8 font-pretendard">
      <PageHeader title="포트폴리오 작성" description="당신의 작품을 소개하고 공유해보세요" />

      <div className="mt-8 space-y-6">
        {/* 카테고리 선택 */}
        <div>
          <label className="block text-sm font-semibold text-moas-text mb-2">
            카테고리 <span className="text-red-500">*</span>
          </label>
          <button
            onClick={openCategoryModal}
            className="w-full px-4 py-3 rounded-lg border-2 border-moas-gray-3 text-left hover:border-moas-main transition-colors"
          >
            {selectedCategory ? (
              <span className="text-moas-text">{POSITION_CATEGORIES[selectedCategory]}</span>
            ) : (
              <span className="text-moas-gray-6">카테고리를 선택해주세요</span>
            )}
          </button>
        </div>

        {/* 제목 */}
        <div>
          <label className="block text-sm font-semibold text-moas-text mb-2">
            제목 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="포트폴리오 제목을 입력해주세요"
            className="w-full px-4 py-3 rounded-lg border-2 border-moas-gray-3 focus:border-moas-main focus:outline-none transition-colors"
          />
        </div>

        {/* 내용 */}
        <div>
          <label className="block text-sm font-semibold text-moas-text mb-2">
            내용 <span className="text-red-500">*</span>
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="포트폴리오에 대한 설명을 작성해주세요"
            rows={8}
            className="w-full px-4 py-3 rounded-lg border-2 border-moas-gray-3 focus:border-moas-main focus:outline-none transition-colors resize-none"
          />
        </div>

        {/* 썸네일 이미지 첨부 */}
        <ThumbnailUploadSection
          thumbnail={thumbnail}
          onUpload={handleThumbnailUpload}
          onRemove={removeThumbnail}
        />

        {/* 추가 이미지 첨부 */}
        <ImageUploadSection
          images={images}
          maxCount={MAX_IMAGE_COUNT}
          onUpload={handleImageUpload}
          onRemove={removeImage}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        />

        {/* 기타 파일 첨부 */}
        <FileUploadSection
          files={otherFiles}
          onUpload={handleOtherFileUpload}
          onRemove={removeOtherFile}
        />

        {/* 파일 용량 표시 */}
        <FileSizeIndicator
          currentSize={getTotalFileSize()}
          maxSize={MAX_FILE_SIZE}
          formatSize={formatFileSize}
        />

        {/* 에러 메시지 */}
        {submitError && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{submitError}</p>
          </div>
        )}

        {/* 작성 완료 버튼 */}
        <div className="flex justify-center pt-8">
          <button
            onClick={handleSubmit}
            disabled={!isFormValid || isSubmitting}
            className="px-12 py-4 bg-moas-main text-moas-text font-semibold text-lg rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                등록 중...
              </>
            ) : (
              '작성 완료'
            )}
          </button>
        </div>
      </div>

      {/* 카테고리 선택 모달 */}
      {showCategoryModal && (
        <CategoryModal
          title="카테고리 선택"
          options={POSITION_CATEGORIES}
          selectedOption={tempCategory}
          onSelect={setTempCategory}
          onClose={() => setShowCategoryModal(false)}
          onApply={handleCategoryApply}
        />
      )}
    </div>
  );
}
