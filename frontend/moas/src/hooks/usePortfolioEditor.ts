// src/pages/portfolio/portfolio-editor/usePortfolioEditor.ts
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortfolio } from '@/api/portfolio';
import type { CreatePortfolioRequest } from '@/types/portfolio';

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

export const usePortfolioEditor = () => {
  const navigate = useNavigate();
  
  // 상태 관리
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

  // 유틸리티 함수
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

  // 카테고리 관련
  const handleCategoryApply = () => {
    setSelectedCategory(tempCategory);
    setShowCategoryModal(false);
  };

  const openCategoryModal = () => {
    setTempCategory(selectedCategory);
    setShowCategoryModal(true);
  };

  // 이미지 업로드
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

  // 기타 파일 업로드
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

  // 파일 삭제
  const removeImage = (id: string) => {
    setImages(images.filter((img) => img.id !== id));
  };

  const removeOtherFile = (id: string) => {
    setOtherFiles(otherFiles.filter((file) => file.id !== id));
  };

  // 드래그 앤 드롭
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

  // 폼 제출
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

  // 폼 유효성 검사
  const isFormValid = selectedCategory && title.trim() && content.trim() && images.length > 0;

  return {
    // 상태
    showCategoryModal,
    selectedCategory,
    tempCategory,
    title,
    content,
    images,
    otherFiles,
    isSubmitting,
    submitError,
    isFormValid,
    
    // 상태 업데이트 함수
    setShowCategoryModal,
    setTempCategory,
    setTitle,
    setContent,
    
    // 핸들러
    handleCategoryApply,
    openCategoryModal,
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
    
    // 상수
    MAX_FILE_SIZE,
    MAX_IMAGE_COUNT,
  };
};