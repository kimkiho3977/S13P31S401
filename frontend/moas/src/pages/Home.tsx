import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import banner1 from '@/assets/banner1.png';

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const totalSlides = 3; // 배너 개수에 맞게 조정하세요

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  return (
    <div className="Home space-y-8">
      {/* 히어로 카드 - 배경 이미지 적용 */}
      <div className="relative">
        <div
          className="rounded-3xl p-12 min-h-[300px] flex items-center justify-center bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url(${banner1})`,
            fontFamily: 'PretendardStd-Medium, sans-serif',
          }}
        >
          <div className="text-center space-y-4 text-gray-800">
            <h1 className="text-5xl font-bold">MOAS</h1>
            <p className="text-xl">블록체인 기반 협업 매칭 플랫폼</p>
          </div>
        </div>

        {/* 슬라이드 컨트롤 */}
        <div className="absolute bottom-3 right-3 font-pretendard">
          <div className="flex items-center gap-0 px-2 py-1 rounded-lg bg-gray-400/20 ">
            {/* 이전 버튼 */}
            <button
              onClick={prevSlide}
              className="w-6 h-6 rounded-full flex items-center justify-center transition-all hover:bg-gray-300/30"
              aria-label="이전 슬라이드"
            >
              <ChevronLeft className="w-5 h-5 text-gray-500" />
            </button>

            {/* 페이지 인디케이터 */}
            <div className="px-3">
              <span className="text-sm font-medium text-gray-500">
                {currentSlide + 1} / {totalSlides}
              </span>
            </div>

            {/* 다음 버튼 */}
            <button
              onClick={nextSlide}
              className="w-6 h-6 rounded-full flex items-center justify-center transition-all hover:bg-gray-300/30"
              aria-label="다음 슬라이드"
            >
              <ChevronRight className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>
      </div>

      {/* 4열 그리드 카드 섹션 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            className="bg-gray-100 rounded-2xl p-6 h-48 flex items-center justify-center hover:bg-gray-200 transition-colors"
          ></div>
        ))}
      </div>
    </div>
  );
};

export default Home;
