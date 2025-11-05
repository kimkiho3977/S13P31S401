import { Button } from '@/components/ui';

interface MainAccountSectionProps {}

const MainAccountSection = ({}: MainAccountSectionProps) => {
  return (
    <div className="flex-1 flex flex-col space-y-8">
      <h1 className="text-3xl font-bold mb-6">마이 페이지</h1>
      {/* 프로젝트 요약 */}
      <div>
        <h3 className="text-lg font-semibold mb-4">프로젝트</h3>
        <div className="flex gap-4">
          {['지원', '진행 중', '완료'].map((title) => (
            <div
              key={title}
              className="flex flex-col items-start w-40 p-6 bg-[var(--color-moas-white)] rounded-2xl space-y-6 shadow-sm"
            >
              <p className="text-sm text-gray-500">{title}</p>
              <p className="text-xl font-bold">34</p>
            </div>
          ))}
        </div>
      </div>

      {/* 진행 중인 프로젝트 */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">진행 중인 프로젝트</h3>
          <Button variant="link" size="sm" className="text-gray-500">
            모두 보기 &gt;
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="h-40 bg-[var(--color-moas-white)] rounded-2xl"></div>
          <div className="h-40 bg-[var(--color-moas-white)] rounded-2xl"></div>
          <div className="h-40 bg-[var(--color-moas-white)] rounded-2xl"></div>
        </div>
      </div>

      {/* 관심있는 프로젝트 */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">관심있는 프로젝트</h3>
          <Button variant="link" size="sm" className="text-gray-500">
            모두 보기 &gt;
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="h-40 bg-[var(--color-moas-white)] rounded-2xl"></div>
          <div className="h-40 bg-[var(--color-moas-white)] rounded-2xl"></div>
          <div className="h-40 bg-[var(--color-moas-white)] rounded-2xl"></div>
        </div>
      </div>
    </div>
  );
};

export default MainAccountSection;
