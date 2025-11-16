// src/pages/admin/dashboard/Dashboard.tsx
import { useState, useEffect } from 'react';
import { Users, Package, ShoppingCart, Wallet } from 'lucide-react';
import { DashboardAlerts } from './components/DashboardAlerts';
import { RecentUsers } from './components/RecentUsers';
import { getMemberList } from '@/api/admin/member';
import { getContractList } from '@/api/admin/contract';

const Dashboard = () => {
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [totalContracts, setTotalContracts] = useState<number>(0);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [usersData, contractsData] = await Promise.all([
        getMemberList(1, 1),
        getContractList(1, 1),
      ]);

      setTotalUsers(usersData.pageInfo.totalElements);
      setTotalContracts(contractsData.pageInfo.totalElements);
    } catch (err) {
      console.error('대시보드 데이터 조회 실패:', err);
    }
  };

  const stats = [
    {
      icon: Users,
      label: '총 사용자',
      value: totalUsers.toString(),
      change: '',
      changeType: 'increase',
    },
    {
      icon: Package,
      label: '모집 중 프로젝트',
      value: '34',
      change: '',
      changeType: 'increase',
    },
    {
      icon: ShoppingCart,
      label: '진행 중 계약',
      value: totalContracts.toString(),
      change: '',
      changeType: 'increase',
    },
    {
      icon: Wallet,
      label: '총 매출',
      value: '.',
      change: '+12.5%',
      changeType: 'increase',
    },
  ];

  return (
    <div className="p-8">
      {/* 알림 섹션 */}
      <DashboardAlerts />

      {/* 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white px-6 py-8 rounded-xl">
              <div className="flex items-center justify-between">
                {/* 1. 아이콘 섹션 (왼쪽) */}
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-blue-50 rounded-xl">
                    <Icon className="w-8 h-8 text-blue-600" />
                  </div>

                  {/* 2. 텍스트/숫자 섹션 (아이콘의 오른쪽) */}
                  <div>
                    <p className="text-base text-gray-600 mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
                  </div>
                </div>

                {/* 3. 변화율 섹션 (오른쪽 끝) */}
                <span className="text-sm font-medium text-green-600 self-start">{stat.change}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 최근 활동 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl">
          <h2 className="text-xl font-bold text-gray-800 mb-4">최근 계약</h2>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between py-3 border-b last:border-b-0"
              >
                <div>
                  <p className="font-medium text-gray-800">계약 #{1000 + i}</p>
                  <p className="text-sm text-gray-600">사용자 {i}</p>
                </div>
                <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">
                  완료
                </span>
              </div>
            ))}
          </div>
        </div>

        <RecentUsers />
      </div>
    </div>
  );
};

export default Dashboard;
