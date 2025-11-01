const Home = () => {
  return (
    <div className="Home space-y-8">
      {/* 히어로 카드 - 스크롤될 정도로 큰 카드 */}
      <div className="bg-gray-100 rounded-3xl p-12 min-h-[300px] flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1
            className="text-5xl font-bold text-gray-800"
            style={{ fontFamily: 'PretendardStd-Medium, sans-serif' }}
          >
            MOAS
          </h1>
          <p
            className="text-xl text-gray-600"
            style={{ fontFamily: 'PretendardStd-Medium, sans-serif' }}
          >
            당신을 위한 협업 매칭 플랫폼{' '}
          </p>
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
