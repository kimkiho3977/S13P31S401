/**
 * BookmarkConfirmationModal Component
 *
 * Props:
 * - isOpen (boolean): 모달 열림 상태
 * - onConfirm (function): 삭제 확인 콜백
 * - onCancel (function): 삭제 취소 콜백
 *
 * Description:
 * 북마크 추가/삭제 확인 모달 컴포넌트
 */

// TODO: DeleteConfirmModal과 통합 고려

import { X } from 'lucide-react';

interface BookmarkConfirmationModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function BookmarkConfirmationModal({
  isOpen,
  onConfirm,
  onCancel,
}: BookmarkConfirmationModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 font-pretendard">
      <div className="bg-white rounded-2xl w-[400px] flex flex-col shadow-xl">
        <div className="flex items-center justify-between p-6 border-b border-moas-gray-3">
          <h2 className="text-xl font-semibold text-moas-text">북마크 해제</h2>
          <button
            onClick={onCancel}
            className="text-moas-gray-6 hover:text-moas-text transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-moas-text text-center">정말 북마크를 해제하시겠습니까?</p>
        </div>

        <div className="p-6 border-t border-moas-gray-3 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-3 rounded-lg border border-moas-gray-3 text-moas-gray-7 font-medium hover:bg-moas-gray-1 transition-colors"
          >
            취소
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-3 rounded-lg bg-moas-main text-moas-text font-medium hover:opacity-90 transition-opacity"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
