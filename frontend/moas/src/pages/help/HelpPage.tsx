import { PageHeader } from '../../components/layout/PageHeader';
import banner1 from '@/assets/banner1.png';

const Help = () => {
  return (
    <div className="Home space-y-8">
      {/* 페이지 헤더 */}
      <PageHeader title="이용 안내" description="MOAS 서비스 이용 방법을 안내합니다." />

      {/* 히어로 카드 */}
      <div className="relative">
        <div
          className="rounded-3xl p-12 min-h-[180px] flex items-center justify-center bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url(${banner1})`,
            fontFamily: 'PretendardStd-Medium, sans-serif',
          }}
        >
          <div className="text-center space-y-4 text-gray-800">
            <h1 className="text-5xl font-medium">MOAS 이용 가이드</h1>
            <p className="text-xl"></p>
          </div>
        </div>

        {/* 슬라이드 컨트롤 */}
      </div>

      {/* 가이드1 */}
      <div className="relative">
        <div
          className="rounded-3xl p-12 min-h-[240px] flex items-center justify-center bg-gray-200"
          style={{
            fontFamily: 'PretendardStd-Medium, sans-serif',
          }}
        >
          <div className="text-center space-y-4 text-gray-800">
            <h1 className="text-5xl font-medium">1</h1>
            <p className="text-xl"></p>
          </div>
        </div>
      </div>

      {/* 가이드2 */}
      <div className="relative">
        <div
          className="rounded-3xl p-12 min-h-[240px] flex items-center justify-center bg-gray-200"
          style={{
            fontFamily: 'PretendardStd-Medium, sans-serif',
          }}
        >
          <div className="text-center space-y-4 text-gray-800">
            <h1 className="text-5xl font-medium">2</h1>
            <p className="text-xl"></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;
