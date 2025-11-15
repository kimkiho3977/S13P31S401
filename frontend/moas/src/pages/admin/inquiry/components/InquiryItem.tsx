// src/pages/admin/inquiry/components/InquiryItem.tsx
import type { AdminInquiryListItem } from '@/api/admin/inquiry';

interface InquiryItemProps {
  inquiry: AdminInquiryListItem;
  index: number;
  onClick: () => void;
}

export const InquiryItem = ({ inquiry, index, onClick }: InquiryItemProps) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const getStatusText = (status: 'PENDING' | 'ANSWERED') => {
    return status === 'PENDING' ? '답변 대기중' : '답변 완료';
  };

  const getStatusColor = (status: 'PENDING' | 'ANSWERED') => {
    return status === 'PENDING'
      ? 'bg-gray-400 text-white border-gray-400'
      : 'bg-black text-white border-black';
  };

  return (
    <tr
      onClick={onClick}
      className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
    >
      <td className="px-8 py-4 text-sm text-gray-700">{index}</td>
      <td className="px-6 py-4 text-sm text-gray-700">{formatDate(inquiry.createdAt)}</td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-800 font-medium">{inquiry.title}</span>
          {inquiry.commentCount > 0 && (
            <span className="text-xs text-blue-600 font-semibold">[{inquiry.commentCount}]</span>
          )}
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex justify-center">
          <span
            className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(inquiry.status)} whitespace-nowrap`}
          >
            {getStatusText(inquiry.status)}
          </span>
        </div>
      </td>
    </tr>
  );
};
