// src/hooks/usePortfolioEditor.ts
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortfolio } from '@/api/portfolio';
import type { CreatePortfolioRequest } from '@/types/portfolio';

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const MAX_IMAGE_COUNT = 10;

interface ThumbnailFile {
  file: File;
  preview: string;
}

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
  const [thumbnail, setThumbnail] = useState<ThumbnailFile | null>(null);
  const [images, setImages] = useState<ImageFile[]>([]);
  const [otherFiles, setOtherFiles] = useState<OtherFile[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // 유틸리티 함수
  const getTotalFileSize = () => {
    const thumbnailSize = thumbnail ? thumbnail.file.size : 0;
    const imageSize = images.reduce((acc, img) => acc + img.file.size, 0);
    const otherSize = otherFiles.reduce((acc, file) => acc + file.file.size, 0);
    return thumbnailSize + imageSize + otherSize;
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

  // 썸네일 업로드
  const handleThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  // 파일 정보 로깅
  console.log('=== 썸네일 업로드 시도 ===');
  console.log('파일명:', file.name);
  console.log('파일 크기:', (file.size / 1024 / 1024).toFixed(2), 'MB');
  console.log('파일 타입:', file.type);

  // 파일 타입 검증
  if (!['image/jpeg', 'image/png'].includes(file.type)) {
    alert('JPG 또는 PNG 파일만 업로드 가능합니다.');
    return;
  }

  // 파일 크기 검증 (예: 10MB)
  const MAX_SINGLE_FILE_SIZE = 10 * 1024 * 1024;
  if (file.size > MAX_SINGLE_FILE_SIZE) {
    alert('파일 크기는 10MB를 초과할 수 없습니다.');
    return;
  }

  // 이미지 해상도 확인 및 미리보기 생성
  const img = new Image();
  const objectUrl = URL.createObjectURL(file);

  img.onload = () => {
    console.log('이미지 해상도:', img.width, 'x', img.height);
    
    // 해상도 제한 (선택사항)
    const MAX_DIMENSION = 4096;
    if (img.width > MAX_DIMENSION || img.height > MAX_DIMENSION) {
      alert(`이미지 크기는 ${MAX_DIMENSION}x${MAX_DIMENSION}px를 초과할 수 없습니다.`);
      URL.revokeObjectURL(objectUrl);
      return;
    }

    console.log('✅ 썸네일 업로드 성공');
    setThumbnail({
      file,
      preview: objectUrl,
    });
  };

  img.onerror = () => {
    console.error('❌ 이미지 로드 실패');
    alert('이미지 파일을 읽을 수 없습니다. 다른 파일을 선택해주세요.');
    URL.revokeObjectURL(objectUrl);
  };

  img.src = objectUrl;
};

  // 썸네일 삭제
  const removeThumbnail = () => {
    if (thumbnail) {
      URL.revokeObjectURL(thumbnail.preview);
      setThumbnail(null);
    }
  };

  // 이미지 업로드
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const files = Array.from(e.target.files || []);
  if (files.length === 0) return;

  console.log('=== 추가 이미지 업로드 시도 ===');
  console.log('파일 개수:', files.length);

  const MAX_SINGLE_FILE_SIZE = 10 * 1024 * 1024;
  const validFiles: ImageFile[] = [];

  files.forEach((file, index) => {
    console.log(`파일 ${index + 1}:`, file.name, (file.size / 1024 / 1024).toFixed(2), 'MB');

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      alert(`${file.name}: JPG 또는 PNG 파일만 업로드 가능합니다.`);
      return;
    }

    if (file.size > MAX_SINGLE_FILE_SIZE) {
      alert(`${file.name}: 파일 크기는 10MB를 초과할 수 없습니다.`);
      return;
    }

    validFiles.push({
      id: `${Date.now()}-${index}`,
      file,
      preview: URL.createObjectURL(file),
    });
  });

  if (images.length + validFiles.length > MAX_IMAGE_COUNT) {
    alert(`이미지는 최대 ${MAX_IMAGE_COUNT}개까지만 업로드 가능합니다.`);
    return;
  }

  console.log('✅ 추가 이미지 업로드 성공:', validFiles.length, '개');
  setImages([...images, ...validFiles]);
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
    const imageToRemove = images.find((img) => img.id === id);
    if (imageToRemove) {
      URL.revokeObjectURL(imageToRemove.preview);
    }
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
  console.log('=== 포트폴리오 등록 시도 ===');
  console.log('카테고리 ID:', selectedCategory);
  console.log('제목:', title);
  console.log('내용 길이:', content.length);
  console.log('썸네일:', thumbnail?.file.name);
  console.log('추가 이미지:', images.length, '개');
  console.log('기타 파일:', otherFiles.length, '개');

  if (!isFormValid) {
    console.error('❌ 필수 항목 미입력');
    alert('필수 항목을 모두 입력해주세요.');
    return;
  }

  setIsSubmitting(true);
  setSubmitError(null);

  try {
    const requestData: CreatePortfolioRequest = {
      positionId: selectedCategory!,
      title,
      description: content,
      thumbnailImage: thumbnail!.file,
      images: images.map((img) => img.file),
      files: otherFiles.map((f) => f.file),
    };

    console.log('API 요청 데이터:', {
      positionId: requestData.positionId,
      title: requestData.title,
      thumbnailImage: requestData.thumbnailImage.name,
      imagesCount: requestData.images?.length || 0,
      filesCount: requestData.files?.length || 0,
    });

    const response = await createPortfolio(requestData);
    
    console.log('✅ 포트폴리오 등록 성공:', response);
    alert('포트폴리오가 등록되었습니다!');
    navigate('/my-portfolio');
  } catch (error: any) {
    console.error('❌ 포트폴리오 등록 실패:', error);
    console.error('에러 상세:', error.response?.data);
    
    const errorMessage = error.response?.data?.message || '포트폴리오 등록에 실패했습니다.';
    setSubmitError(errorMessage);
    alert(errorMessage);
  } finally {
    setIsSubmitting(false);
  }
};

  // 폼 유효성 검사
  const isFormValid = selectedCategory && title.trim() && content.trim() && thumbnail !== null;

  return {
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
    
    // 상태 업데이트 함수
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
    
    // 상수
    MAX_FILE_SIZE,
    MAX_IMAGE_COUNT,
  };
};