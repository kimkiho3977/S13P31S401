// src/pages/admin/Dashboard.tsx
import { Users, Package, ShoppingCart, DollarSign } from 'lucide-react';

const Dashboard = () => {
  const stats = [
    {
      icon: Users,
      label: '총 사용자',
      value: '1,234',
      change: '+12.5%',
      changeType: 'increase',
    },
    {
      icon: Package,
      label: '총 상품',
      value: '567',
      change: '+8.2%',
      changeType: 'increase',
    },
    {
      icon: ShoppingCart,
      label: '총 주문',
      value: '890',
      change: '+23.1%',
      changeType: 'increase',
    },
    {
      icon: DollarSign,
      label: '총 매출',
      value: '₩45.2M',
      change: '+15.3%',
      changeType: 'increase',
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">대시보드</h1>
        <p className="text-gray-600 mt-2">관리자 현황을 한눈에 확인하세요</p>
      </div>

      {/* 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <Icon className="w-6 h-6 text-blue-600" />
                </div>
                <span className="text-sm font-medium text-green-600">{stat.change}</span>
              </div>
              <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* 최근 활동 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">최근 주문</h2>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between py-3 border-b last:border-b-0"
              >
                <div>
                  <p className="font-medium text-gray-800">주문 #{1000 + i}</p>
                  <p className="text-sm text-gray-600">홍길동 · 2시간 전</p>
                </div>
                <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">
                  완료
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">신규 사용자</h2>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between py-3 border-b last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">사용자 {i}</p>
                    <p className="text-sm text-gray-600">user{i}@email.com</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">{i}시간 전</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
