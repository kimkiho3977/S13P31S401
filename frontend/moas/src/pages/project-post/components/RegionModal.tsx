// src/pages/project-post/components/RegionModal.tsx
import { useState } from 'react';
import { X } from 'lucide-react';
import { PROVINCES, DISTRICTS } from '@/constants/regions';

interface RegionModalProps {
  selectedRegions: Array<{ provinceCode: string; districtCode: string }>;
  onSelect: (region: { provinceCode: string; districtCode: string }) => void;
  onClose: () => void;
  onApply: () => void;
}

export function RegionModal({ selectedRegions, onSelect, onClose, onApply }: RegionModalProps) {
  const [selectedProvinceCode, setSelectedProvinceCode] = useState<string>('');

  const availableDistricts = selectedProvinceCode ? DISTRICTS[selectedProvinceCode] || [] : [];

  const isDistrictSelected = (districtCode: string) => {
    return selectedRegions.some((r) => r.districtCode === districtCode);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 font-pretendard">
      <div className="bg-white rounded-2xl w-[900px] max-h-[80vh] flex flex-col shadow-xl">
        <div className="flex items-center justify-between p-6 border-b border-moas-gray-3">
          <h2 className="text-xl font-semibold text-moas-text">지역 선택</h2>
          <button
            onClick={onClose}
            className="text-moas-gray-6 hover:text-moas-text transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* 시/도 */}
            <div>
              <h3 className="text-base font-semibold text-moas-text mb-3">시/도</h3>
              <div className="grid grid-cols-4 gap-3">
                {PROVINCES.map((province) => (
                  <button
                    key={province.code}
                    onClick={() => setSelectedProvinceCode(province.code)}
                    className={`px-4 py-3 rounded-lg text-sm font-medium text-center transition-all ${
                      selectedProvinceCode === province.code
                        ? 'bg-moas-main text-moas-text border-2 border-moas-main'
                        : 'bg-moas-gray-1 text-moas-gray-7 border-2 border-transparent hover:border-moas-gray-3'
                    }`}
                  >
                    {province.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 구/군 */}
            <div>
              <h3 className="text-base font-semibold text-moas-text mb-3">구/군</h3>
              {selectedProvinceCode ? (
                <div className="grid grid-cols-4 gap-3">
                  {availableDistricts.map((district) => (
                    <button
                      key={district.code}
                      onClick={() =>
                        onSelect({
                          provinceCode: selectedProvinceCode,
                          districtCode: district.code,
                        })
                      }
                      className={`px-4 py-3 rounded-lg text-sm font-medium text-center transition-all ${
                        isDistrictSelected(district.code)
                          ? 'bg-moas-main text-moas-text border-2 border-moas-main'
                          : 'bg-moas-gray-1 text-moas-gray-7 border-2 border-transparent hover:border-moas-gray-3'
                      }`}
                    >
                      {district.name}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-32 text-moas-gray-5">
                  시/도를 먼저 선택해주세요
                </div>
              )}
            </div>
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
