import { Map, Building2, Shield, Heart } from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {

  const features = [
    {
      icon: Map,
      title: '시설 지도',
      description: '올림픽공원 내 모든 시설을 지도에서 확인하세요',
      color: 'from-[#00B259] to-[#6DC067]',
      action: () => onNavigate('map'),
    },
    {
      icon: Shield,
      title: '대피시설',
      description: '비상시 대피할 수 있는 안전한 시설 정보',
      color: 'from-[#6DC067] to-[#50B848]',
      action: () => onNavigate('facilities'),
    },
    {
      icon: Heart,
      title: '안전시설',
      description: '병원, 약국, AED 위치를 빠르게 찾아보세요',
      color: 'from-[#50B848] to-[#63CAE1]',
      action: () => onNavigate('facilities'),
    },
    {
      icon: Building2,
      title: '편의시설',
      description: '화장실, 주차장 등 편의시설 안내',
      color: 'from-[#6DC067] to-[#34C3E0]',
      action: () => onNavigate('facilities'),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F0F9F6] to-[#E8F5F1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <img
              src="/olympicpark_pi_symbol.jpg"
              alt="Olympic Park"
              className="h-32 w-32 rounded-full shadow-xl border-4 border-white"
            />
          </div>
          <h1 className="text-5xl font-bold text-[#00B259] mb-4">
            올림픽공원에 오신 것을 환영합니다
          </h1>
          <p className="text-xl text-gray-700 max-w-2xl mx-auto">
            편리하고 안전한 올림픽공원 방문을 위한 종합 안내 서비스
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <button
                key={index}
                onClick={feature.action}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-2 text-left group"
              >
                <div className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon size={32} className="text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </button>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-[#00B259]">주요 안내사항</h2>
            <img src="/브이_백호돌이.png" alt="Hodori" className="h-16 w-16 object-contain" />
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-4 bg-gradient-to-br from-[#F0F9F6] to-[#E8F5F1] rounded-xl">
              <h3 className="font-bold text-[#00B259] mb-2">긴급 상황</h3>
              <p className="text-sm text-gray-700">
                비상시에는 가장 가까운 대피시설로 이동하세요. 지도에서 실시간 위치를 확인할 수 있습니다.
              </p>
            </div>
            <div className="p-4 bg-gradient-to-br from-[#F0F9F6] to-[#E8F5F1] rounded-xl">
              <h3 className="font-bold text-[#00B259] mb-2">의료 지원</h3>
              <p className="text-sm text-gray-700">
                응급 상황 발생 시 안전시설 메뉴에서 가장 가까운 병원과 AED 위치를 찾으세요.
              </p>
            </div>
            <div className="p-4 bg-gradient-to-br from-[#F0F9F6] to-[#E8F5F1] rounded-xl">
              <h3 className="font-bold text-[#00B259] mb-2">편의 시설</h3>
              <p className="text-sm text-gray-700">
                화장실, 주차장 등 편의시설은 지도나 시설정보 메뉴에서 확인하실 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
