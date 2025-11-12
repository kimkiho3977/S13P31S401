// src/pages/artist-project-list/components/FilterButton.tsx

interface FilterButtonProps {
  label: string;
  count?: number; // ⭐ 아이템 개수 추가
  isActive: boolean;
  disabled?: boolean;
  onClick: () => void;
}

export function FilterButton({ label, count, isActive, disabled, onClick }: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-full px-4 py-2 font-pretendard text-sm font-medium transition-colors ${
        disabled
          ? 'bg-moas-gray-2 text-moas-gray-5 cursor-not-allowed'
          : isActive
            ? 'bg-moas-main cursor-pointer'
            : 'bg-moas-gray-1 text-moas-gray-7 cursor-pointer'
      }`}
    >
      {label} {count !== undefined && `(${count})`}
    </button>
  );
}
