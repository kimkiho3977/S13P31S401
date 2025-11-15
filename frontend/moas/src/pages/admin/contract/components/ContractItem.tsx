// src/pages/admin/contract/components/ContractItem.tsx
import type { ContractListItem } from '@/api/admin/contract';
import { CONTRACT_STATUS_MAP, CONTRACT_STATUS_COLORS } from '../contract';

interface ContractItemProps {
  contract: ContractListItem & { leaderProfileUrl?: string; artistProfileUrl?: string };
  onClick: () => void;
}

export const ContractItem = ({ contract, onClick }: ContractItemProps) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('ko-KR').format(amount);
  };

  // 상태에 따른 텍스트 크기 결정
  const getTextSize = (status: string) => {
    return status === 'ARTIST_SIGNED' || status === 'DECLINED' ? 'text-[0.6rem]' : 'text-xs';
  };

  return (
    <tr
      onClick={onClick}
      className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
    >
      <td className="px-4 py-4 text-sm text-gray-700">{contract.contractId}</td>
      <td className="px-4 py-4">
        <p className="text-sm font-semibold text-gray-800">{contract.title}</p>
        <p className="text-xs text-gray-500 mt-1">생성일: {formatDate(contract.createdAt)}</p>
      </td>
      <td className="px-4 py-4">
        <p className="text-sm text-gray-800">{contract.project.title}</p>
        <p className="text-xs text-gray-500">ID: {contract.project.id}</p>
      </td>
      <td className="px-4 py-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {contract.leaderProfileUrl ? (
              <img
                src={contract.leaderProfileUrl}
                alt={contract.leader.nickname}
                className="w-6 h-6 rounded-full object-cover"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                <span className="text-xs text-blue-600">L</span>
              </div>
            )}
            <div>
              <p className="text-xs text-gray-500">리더</p>
              <p className="text-sm text-gray-800">{contract.leader.nickname}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {contract.artistProfileUrl ? (
              <img
                src={contract.artistProfileUrl}
                alt={contract.artist.nickname}
                className="w-6 h-6 rounded-full object-cover"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center">
                <span className="text-xs text-purple-600">A</span>
              </div>
            )}
            <div>
              <p className="text-xs text-gray-500">아티스트</p>
              <p className="text-sm text-gray-800">{contract.artist.nickname}</p>
            </div>
          </div>
        </div>
      </td>
      <td className="px-4 py-4 text-center">
        <p className="text-sm font-semibold text-gray-800">{formatAmount(contract.amount)}원</p>
      </td>
      <td className="px-4 py-4">
        <div className="flex justify-center">
          <span
            className={`px-2 py-1 ${getTextSize(contract.status)} font-semibold rounded-full border ${CONTRACT_STATUS_COLORS[contract.status]} whitespace-pre-line leading-tight`}
          >
            {CONTRACT_STATUS_MAP[contract.status]}
          </span>
        </div>
      </td>
      <td className="px-4 py-4 text-center">
        <p className="text-xs text-gray-600">{formatDate(contract.startAt)}</p>
        <p className="text-xs text-gray-400">~</p>
        <p className="text-xs text-gray-600">{formatDate(contract.endAt)}</p>
      </td>
    </tr>
  );
};
