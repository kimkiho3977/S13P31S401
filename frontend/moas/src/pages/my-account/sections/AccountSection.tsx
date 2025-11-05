// TODO: 임시 디자인입니다. 디자인 확정되면 수정 필요합니다.

const AccountSection = () => {
  return (
    <div className="flex-1 flex flex-col space-y-8">
      {/* 헤더 */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-6">내 계좌</h1>
        {/* 계좌 정보 요약 */}
        <h3 className="text-lg font-semibold mb-4">계좌 정보</h3>
        <div className="flex gap-8">
          {['총 잔액', '예치금', '출금 가능 금액'].map((title) => (
            <div
              key={title}
              className="flex flex-col items-start w-50 p-6 bg-[var(--color-moas-white)] rounded-2xl space-y-6 shadow-sm"
            >
              <p className="text-sm text-gray-500">{title}</p>
              <p className="text-xl font-bold">1,000,000원</p>
            </div>
          ))}
        </div>
      </div>

      {/* 계좌 거래 내역 */}
      <div>
        <h3 className="text-lg font-semibold mb-4">계좌 거래 내역</h3>
        <div className="space-y-4">
          {/* 거래 내역 아이템 - 예시 */}
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex justify-between items-center p-4 bg-[var(--color-moas-white)] rounded-2xl shadow-sm"
            >
              <div>
                <p className="font-medium">프로젝트 지원금 입금</p>
                <p className="text-sm text-gray-500">2024-06-15 14:30</p>
              </div>
              <p className="font-bold text-green-600">+500,000원</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AccountSection;
