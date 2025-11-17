// src/pages/artist-project-list/components/ApplicationViewModal.tsx

import { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import apiClient from '@/api/axios';
import type { ApplicationDetails } from '@/types/application';

interface ApplicationViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicationId: number | null;
}

export function ApplicationViewModal({ isOpen, onClose, applicationId }: ApplicationViewModalProps) {
  const [application, setApplication] = useState<ApplicationDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && applicationId) {
      fetchApplicationDetails();
    }
  }, [isOpen, applicationId]);

  const fetchApplicationDetails = async () => {
    if (!applicationId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get<ApplicationDetails>(`/applications/${applicationId}`);
      setApplication(response.data);
    } catch (err: any) {
      console.error('Failed to fetch application details:', err);
      setError(err.response?.data?.message || '지원서 정보를 불러올 수 없습니다.');
      // Optionally close the modal on error after a delay
      // setTimeout(onClose, 2000);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setApplication(null);
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 font-pretendard">
      <div className="bg-white rounded-2xl w-[90vw] max-w-4xl h-[90vh] flex flex-col shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-moas-gray-3 shrink-0">
          <h1 className="text-2xl font-bold text-gray-900">지원서 상세</h1>
          <button onClick={handleClose} className="text-moas-gray-6 hover:text-moas-text transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading && (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
          )}
          {error && (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <p className="text-red-600 mb-4">{error}</p>
              </div>
            </div>
          )}
          {!loading && !error && application && (
            <main className="space-y-8">
              {/* 지원자 정보 */}
              <section>
                <h2 className="text-xl font-semibold mb-4 border-b pb-3">지원자 정보</h2>
                <div className="flex items-center gap-4">
                  <img
                    src={application.applicant.profileImageUrl}
                    alt={application.applicant.nickname}
                    className="w-20 h-20 rounded-full object-cover border"
                  />
                  <div>
                    <h3 className="text-lg font-bold">{application.applicant.nickname}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                      <span>⭐ {application.applicant.averageRating.toFixed(1)}</span>
                      <span>·</span>
                      <span>리뷰 {application.applicant.reviewCount}개</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* 한마디 */}
              <section>
                <h2 className="text-xl font-semibold mb-4 border-b pb-3">한마디</h2>
                <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                  {application.message}
                </p>
              </section>

              {/* 제출한 포트폴리오 */}
              <section>
                <h2 className="text-xl font-semibold mb-4 border-b pb-3">제출한 포트폴리오</h2>
                <div className="mt-4">
                  <h3 className="text-lg font-bold text-gray-900">{application.portfolio.title}</h3>
                  <p className="text-sm text-gray-500 mt-1 mb-4">
                    {application.portfolio.categoryName} &gt; {application.portfolio.positionName}
                  </p>
                  <p className="text-gray-700 mb-6 whitespace-pre-wrap leading-relaxed">
                    {application.portfolio.description}
                  </p>

                  {application.portfolio.images?.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-md font-semibold mb-3">이미지</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {application.portfolio.images.map((img) => (
                          <img
                            key={img.imageId}
                            src={img.imageUrl}
                            alt={`portfolio-image-${img.imageId}`}
                            className="rounded-lg object-cover w-full h-auto border"
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {application.portfolio.files?.length > 0 && (
                    <div>
                      <h4 className="text-md font-semibold mb-3">첨부 파일</h4>
                      <ul className="space-y-2">
                        {application.portfolio.files.map((file) => (
                          <li key={file.fileId} className="flex items-center">
                            <a
                              href={file.storedFileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline hover:text-blue-800 transition-colors"
                            >
                              {file.originalFileName}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            </main>
          )}
        </div>
      </div>
    </div>
  );
}
