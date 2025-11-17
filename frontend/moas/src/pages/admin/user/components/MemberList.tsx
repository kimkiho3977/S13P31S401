// src/pages/admin/user/components/MemberList.tsx
import type { MemberListItem } from '@/api/admin/member';
import { MemberItem } from './MemberItem';

interface MemberListProps {
  members: MemberListItem[];
  onMemberClick: (memberId: number) => void;
}

export const MemberList = ({ members, onMemberClick }: MemberListProps) => {
  if (members.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-20 text-center">
        <p className="text-gray-600">회원이 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b-2 border-gray-200">
          <tr>
            {/* 인덱스 컬럼 헤더 (공백) */}
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 w-16"></th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 w-24">ID</th>
            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800">회원 정보</th>
            <th className="px-6 py-4 text-center text-sm font-semibold text-gray-800 w-32">역할</th>
            <th className="px-6 py-4 text-center text-sm font-semibold text-gray-800 w-40">
              가입일
            </th>
          </tr>
        </thead>
        <tbody>
          {members.map((member, index) => (
            <MemberItem
              key={member.id}
              member={member}
              index={index + 1}
              onClick={() => onMemberClick(member.id)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};
