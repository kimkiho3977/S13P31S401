// src/pages/portfolio/portfolio-editor/PortfolioEditor.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Upload, GripVertical, Image as ImageIcon, FileText, Loader2 } from 'lucide-react';
import faviconImage from '@/assets/favicon.png';
import { POSITION_CATEGORIES } from '@/constants/categories';
import { createPortfolio } from '@/api/portfolio';
import type { CreatePortfolioRequest } from '@/types/portfolio';

interface PageHeaderProps {
  title: string;
  description: string;
}

function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="w-full flex justify-between items-start font-pretendard">
      <div className="flex-1">
        <h1 className="text-3xl font-semibold text-moas-text leading-tight">{title}</h1>
        <p className="text-lg text-moas-gray-7 leading-snug mt-1">{description}</p>
      </div>
      <div className="flex-shrink-0 self-end mb-2">
        <img src={faviconImage} alt="Favicon" className="h-18 w-18 object-contain" />
      </div>
    </div>
  );
}

interface FilterModalProps {
  title: string;
  options: Record<number, string>;
  selectedOption: number | null;
  onSelect: (key: number) => void;
  onClose: () => void;
  onApply: () => void;
}

function CategoryModal({
  title,
  options,
  selectedOption,
  onSelect,
  onClose,
  onApply,
}: FilterModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 font-pretendard">
      <div className="bg-white rounded-2xl w-[500px] max-h-[600px] flex flex-col shadow-xl">
        <div className="flex items-center justify-between p-6 border-b border-moas-gray-3">
          <h2 className="text-xl font-semibold text-moas-text">{title}</h2>
          <button
            onClick={onClose}
            className="text-moas-gray-6 hover:text-moas-text transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(options).map(([key, value]) => (
              <button
                key={key}
                onClick={() => onSelect(Number(key))}
                className={`px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  selectedOption === Number(key)
                    ? 'bg-moas-main text-moas-text border-2 border-moas-main'
                    : 'bg-moas-gray-1 text-moas-gray-7 border-2 border-transparent hover:border-moas-gray-3'
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 border-t border-moas-gray-3 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 rounded-lg border border-moas-gray-3 text-moas-gray-7 font-medium hover:bg-moas-gray-1 transition-colors"
          >
            취소
          </button>
          <button
            onClick={onApply}
            className="flex-1 px-4 py-3 rounded-lg bg-moas-main text-moas-text font-medium hover:opacity-90 transition-opacity"
          >
            적용하기
          </button>
        </div>
      </div>
    </div>
  );
}

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const MAX_IMAGE_COUNT = 10;

interface ImageFile {
  id: string;
  file: File;
  preview: string;
}

interface OtherFile {
  id: string;
  file: File;
  name: string;
}

export default function PortfolioEditor() {
  const navigate = useNavigate();
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [tempCategory, setTempCategory] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [images, setImages] = useState<ImageFile[]>([]);
  const [otherFiles, setOtherFiles] = useState<OtherFile[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const getTotalFileSize = () => {
    const imageSize = images.reduce((acc, img) => acc + img.file.size, 0);
    const otherSize = otherFiles.reduce((acc, file) => acc + file.file.size, 0);
    return imageSize + otherSize;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const handleCategoryApply = () => {
    setSelectedCategory(tempCategory);
    setShowCategoryModal(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const currentTotalSize = getTotalFileSize();
    const newImages: ImageFile[] = [];
    let newFilesSize = 0;

    Array.from(files).forEach((file) => {
      if (file.type === 'image/jpeg' || file.type === 'image/png') {
        if (images.length + newImages.length >= MAX_IMAGE_COUNT) {
          alert('이미지는 최대 10개까지만 첨부할 수 있습니다.');
          return;
        }
        if (currentTotalSize + newFilesSize + file.size > MAX_FILE_SIZE) {
          alert('전체 파일 용량이 100MB를 초과할 수 없습니다.');
          return;
        }
        const id = Math.random().toString(36).substr(2, 9);
        const preview = URL.createObjectURL(file);
        newImages.push({ id, file, preview });
        newFilesSize += file.size;
      }
    });

    setImages([...images, ...newImages]);
  };

  const handleOtherFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const currentTotalSize = getTotalFileSize();
    const newFiles: OtherFile[] = [];
    let newFilesSize = 0;

    Array.from(files).forEach((file) => {
      if (currentTotalSize + newFilesSize + file.size > MAX_FILE_SIZE) {
        alert('전체 파일 용량이 100MB를 초과할 수 없습니다.');
        return;
      }
      newFiles.push({
        id: Math.random().toString(36).substr(2, 9),
        file,
        name: file.name,
      });
      newFilesSize += file.size;
    });

    setOtherFiles([...otherFiles, ...newFiles]);
  };

  const removeImage = (id: string) => {
    setImages(images.filter((img) => img.id !== id));
  };

  const removeOtherFile = (id: string) => {
    setOtherFiles(otherFiles.filter((file) => file.id !== id));
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newImages = [...images];
    const draggedImage = newImages[draggedIndex];
    newImages.splice(draggedIndex, 1);
    newImages.splice(index, 0, draggedImage);

    setImages(newImages);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleSubmit = async () => {
    // 유효성 검사
    if (!selectedCategory) {
      alert('카테고리를 선택해주세요.');
      return;
    }
    if (!title.trim()) {
      alert('제목을 입력해주세요.');
      return;
    }
    if (!content.trim()) {
      alert('내용을 입력해주세요.');
      return;
    }
    if (images.length === 0) {
      alert('최소 1개 이상의 이미지를 업로드해주세요.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // 첫 번째 이미지를 썸네일로 사용
      const thumbnailImage = images[0].file;
      const additionalImages = images.slice(1).map((img) => img.file);

      const requestData: CreatePortfolioRequest = {
        positionId: selectedCategory,
        title: title.trim(),
        description: content.trim(),
        thumbnailImage,
        images: additionalImages.length > 0 ? additionalImages : undefined,
        files: otherFiles.length > 0 ? otherFiles.map((f) => f.file) : undefined,
      };

      console.log('📤 포트폴리오 등록 요청:', {
        positionId: requestData.positionId,
        title: requestData.title,
        thumbnailImage: thumbnailImage.name,
        imagesCount: additionalImages.length,
        filesCount: otherFiles.length,
      });

      const response = await createPortfolio(requestData);

      console.log('✅ 포트폴리오 등록 성공:', response);

      // 성공 시 포트폴리오 목록 페이지로 이동
      alert('포트폴리오가 성공적으로 등록되었습니다!');
      navigate('/portfolios'); // 실제 라우트에 맞게 수정
    } catch (error: any) {
      console.error('❌ 포트폴리오 등록 실패:', error);
      const errorMessage = error.response?.data?.message || '포트폴리오 등록에 실패했습니다.';
      setSubmitError(errorMessage);
      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = selectedCategory && title.trim() && content.trim() && images.length > 0;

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
            onClick={() => {
              setTempCategory(selectedCategory);
              setShowCategoryModal(true);
            }}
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

        {/* 이미지 첨부 */}
        <div>
          <label className="block text-sm font-semibold text-moas-text mb-2">
            이미지 첨부 (JPG, PNG) <span className="text-red-500">*</span>
          </label>
          <p className="text-xs text-moas-gray-6 mb-3">첫 번째 이미지가 썸네일로 사용됩니다.</p>
          <div className="space-y-4">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-moas-gray-4 rounded-lg cursor-pointer hover:border-moas-main transition-colors bg-moas-gray-1">
              <div className="flex flex-col items-center">
                <ImageIcon className="w-8 h-8 text-moas-gray-6 mb-2" />
                <p className="text-sm text-moas-gray-7">이미지를 선택하거나 드래그하세요</p>
                <p className="text-xs text-moas-gray-6 mt-1">
                  JPG, PNG 파일만 가능 (최대 {MAX_IMAGE_COUNT}개)
                </p>
              </div>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            {images.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-moas-gray-7">
                    {images.length} / {MAX_IMAGE_COUNT}개
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  {images.map((image, index) => (
                    <div
                      key={image.id}
                      draggable
                      onDragStart={() => handleDragStart(index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDragEnd={handleDragEnd}
                      className="relative group cursor-move bg-white rounded-lg border-2 border-moas-gray-3 overflow-hidden"
                    >
                      <div className="absolute top-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                        {index === 0 && '📌 '}
                        {index + 1}
                      </div>
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <GripVertical className="w-5 h-5 text-white drop-shadow-lg" />
                      </div>
                      <img
                        src={image.preview}
                        alt={`preview-${index}`}
                        className="w-full h-32 object-cover"
                      />
                      <button
                        onClick={() => removeImage(image.id)}
                        className="absolute bottom-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 기타 파일 첨부 */}
        <div>
          <label className="block text-sm font-semibold text-moas-text mb-2">기타 파일 첨부</label>
          <div className="space-y-4">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-moas-gray-4 rounded-lg cursor-pointer hover:border-moas-main transition-colors bg-moas-gray-1">
              <div className="flex flex-col items-center">
                <Upload className="w-8 h-8 text-moas-gray-6 mb-2" />
                <p className="text-sm text-moas-gray-7">파일을 선택하거나 드래그하세요</p>
                <p className="text-xs text-moas-gray-6 mt-1">모든 파일 형식 가능합니다</p>
              </div>
              <input type="file" multiple onChange={handleOtherFileUpload} className="hidden" />
            </label>

            {otherFiles.length > 0 && (
              <div className="space-y-2">
                {otherFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3 bg-moas-gray-1 rounded-lg border border-moas-gray-3"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-moas-gray-6" />
                      <span className="text-sm text-moas-text">{file.name}</span>
                    </div>
                    <button
                      onClick={() => removeOtherFile(file.id)}
                      className="text-moas-gray-6 hover:text-red-500 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 파일 용량 표시 */}
        <div className="flex items-center justify-between p-4 bg-moas-gray-1 rounded-lg border border-moas-gray-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-moas-text">전체 파일 용량</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-moas-text">
              {formatFileSize(getTotalFileSize())} / {formatFileSize(MAX_FILE_SIZE)}
            </span>
            <div className="w-32 h-2 bg-moas-gray-3 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${
                  getTotalFileSize() > MAX_FILE_SIZE * 0.9
                    ? 'bg-red-500'
                    : getTotalFileSize() > MAX_FILE_SIZE * 0.7
                      ? 'bg-yellow-500'
                      : 'bg-moas-main'
                }`}
                style={{ width: `${Math.min((getTotalFileSize() / MAX_FILE_SIZE) * 100, 100)}%` }}
              />
            </div>
            <span className="text-xs text-moas-gray-6">
              {Math.round((getTotalFileSize() / MAX_FILE_SIZE) * 100)}%
            </span>
          </div>
        </div>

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
