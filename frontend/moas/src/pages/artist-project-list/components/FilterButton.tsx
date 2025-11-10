// src/pages/artist-project-list/components/FilterButton.tsx

interface FilterButtonProps {
  label: string;
  isActive: boolean;
  disabled?: boolean; // ⭐ 추가
  onClick: () => void;
}

export function FilterButton({ label, isActive, onClick }: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-4 py-2 font-pretendard text-sm font-medium transition-colors cursor-pointer ${
        isActive ? 'bg-moas-main' : 'bg-moas-gray-1 text-moas-gray-7' // hover 효과 제거
      }`}
    >
      {label}
    </button>
  );
}
