import { useState, useEffect } from 'react';
import {
  Shield, Heart, Building2, MapPin, Phone, Users, Award,
  HelpCircle, ChevronDown, Trash2, Droplet
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type {
  EarthquakeFacility, Hospital, Pharmacy, ConvenientFacility, FAQ
} from '../types';

type FacilityCategory = 'shelters' | 'safety' | 'amenities' | 'faq';

export default function FacilitiesPage() {
  const [activeCategory, setActiveCategory] = useState<FacilityCategory>('shelters');

  const [earthquakeFacilities, setEarthquakeFacilities] = useState<EarthquakeFacility[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [convenientFacilities, setConvenientFacilities] = useState<ConvenientFacility[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);

  const [safetyFilter, setSafetyFilter] = useState<'all' | 'hospital' | 'pharmacy'>('all');
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [
        earthquakeRes,
        hospitalsRes,
        pharmaciesRes,
        convenientRes,
        faqRes
      ] = await Promise.all([
        supabase
          .from('earthquake_facilities')
          .select(
            'id,name,address,capacity,area,longitude,latitude,efficiency_e,excellence_score,excellence_grade,created_at,updated_at'
          )
          .order('excellence_score', { ascending: false }),

        supabase
          .from('hospitals')
          .select(
            'id,name,type,district,address,phone,website,total_doctors,general_doctors,interns,residents,specialists,dental_general,dental_interns,dental_residents,dental_specialists,oriental_general,oriental_interns,oriental_residents,oriental_specialists,midwives,longitude,latitude,created_at,updated_at'
          ),

        supabase
          .from('pharmacies')
          .select('id,name,district,address,phone,longitude,latitude,created_at,updated_at'),

        supabase
          .from('convenient_facilities')
          .select('id,type,location,detail_location,latitude,longitude,note,created_at,updated_at'),

        // DB: faq(title, content) → UI/타입: question, answer 로 매핑
        supabase
          .from('faq')
          .select('id,category,title,content,created_at,updated_at')
          .order('created_at', { ascending: false }),
      ]);

      if (earthquakeRes.error) throw earthquakeRes.error;
      if (hospitalsRes.error) throw hospitalsRes.error;
      if (pharmaciesRes.error) throw pharmaciesRes.error;
      if (convenientRes.error) throw convenientRes.error;
      if (faqRes.error) throw faqRes.error;

      setEarthquakeFacilities(earthquakeRes.data ?? []);
      setHospitals(hospitalsRes.data ?? []);
      setPharmacies(pharmaciesRes.data ?? []);
      setConvenientFacilities(convenientRes.data ?? []);

      // FAQ 매핑: DB(title/content) → 타입(question/answer)
      const mappedFaqs: FAQ[] = (faqRes.data ?? []).map((row: any) => ({
        id: row.id,
        category: row.category,
        question: row.title,
        answer: row.content,
        // DB에 priority가 없으므로 일단 0으로 세팅 (원하면 컬럼 추가)
        priority: 0,
        created_at: row.created_at,
      }));
      setFaqs(mappedFaqs);
    } catch (e: any) {
      setError(e?.message ?? '데이터 로드 실패');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: 'shelters', label: '대피시설', icon: Shield, color: 'from-[#00B259] to-[#6DC067]' },
    { id: 'safety', label: '안전시설', icon: Heart, color: 'from-[#6DC067] to-[#50B848]' },
    { id: 'amenities', label: '편의시설', icon: Building2, color: 'from-[#6DC067] to-[#34C3E0]' },
    { id: 'faq', label: 'FAQ', icon: HelpCircle, color: 'from-[#34C3E0] to-[#00B259]' },
  ] as const;

  const safetyFacilities =
    safetyFilter === 'hospital'
      ? hospitals
      : safetyFilter === 'pharmacy'
      ? pharmacies
      : [...hospitals, ...pharmacies];

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A':
        return 'bg-green-100 text-green-800';
      case 'B':
        return 'bg-blue-100 text-blue-800';
      case 'C':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getFacilityIcon = (type: string) => {
    switch (type) {
      case '쓰레기통':
        return Trash2;
      case '화장실':
        return Building2;
      case '음수대':
        return Droplet;
      default:
        return MapPin;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center text-gray-500">
        불러오는 중…
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen grid place-items-center text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F0F9F6] to-[#E8F5F1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold text-[#00B259] mb-8">시설 정보</h1>

        <div className="flex flex-wrap gap-3 mb-8">
          {categories.map((category) => {
            const Icon = category.icon;
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id as FacilityCategory)}
                className={`px-6 py-3 rounded-xl flex items-center space-x-2 transition-all shadow-lg ${
                  isActive
                    ? `bg-gradient-to-r ${category.color} text-white`
                    : 'bg-white text-gray-600 hover:shadow-xl'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{category.label}</span>
              </button>
            );
          })}
        </div>

        {/* 대피시설 */}
        {activeCategory === 'shelters' && (
          <div>
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
              <h2 className="text-2xl font-bold text-[#00B259] mb-4">대피시설 우수성 평가</h2>
              <p className="text-gray-600 mb-4">
                각 대피시설은 안전성, 접근성, 수용 능력을 기준으로 평가되었습니다.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {earthquakeFacilities.map((facility) => (
                <div
                  key={facility.id}
                  className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-2xl transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">
                        {facility.name}
                      </h3>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getGradeColor(
                          facility.excellence_grade
                        )}`}
                      >
                        등급 {facility.excellence_grade ?? '-'}
                      </span>
                    </div>
                    <div className="bg-gradient-to-br from-[#00B259] to-[#6DC067] p-3 rounded-xl">
                      <Shield size={24} className="text-white" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-sm">
                      <MapPin size={16} className="text-[#00B259] flex-shrink-0" />
                      <span className="text-gray-700">{facility.address}</span>
                    </div>

                    {typeof facility.capacity === 'number' && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Users size={16} className="text-[#00B259] flex-shrink-0" />
                        <span className="text-gray-700">
                          수용 인원:{' '}
                          <strong>{facility.capacity.toLocaleString()}명</strong>
                        </span>
                      </div>
                    )}

                    {typeof facility.area === 'number' && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Building2 size={16} className="text-[#00B259] flex-shrink-0" />
                        <span className="text-gray-700">
                          면적:{' '}
                          <strong>{facility.area.toLocaleString()}㎡</strong>
                        </span>
                      </div>
                    )}

                    {typeof facility.excellence_score === 'number' && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Award size={16} className="text-[#00B259] flex-shrink-0" />
                        <span className="text-gray-700">
                          우수성 점수:{' '}
                          <strong>{facility.excellence_score.toFixed(1)}</strong>
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {earthquakeFacilities.length === 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <Shield size={48} className="text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">등록된 대피시설이 없습니다.</p>
              </div>
            )}
          </div>
        )}

        {/* 안전시설 */}
        {activeCategory === 'safety' && (
          <div>
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
              <h2 className="text-2xl font-bold text-[#6DC067] mb-4">안전시설 안내</h2>
              <p className="text-gray-600 mb-4">응급 상황 시 이용할 수 있는 의료 시설입니다.</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSafetyFilter('all')}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    safetyFilter === 'all'
                      ? 'bg-[#6DC067] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  전체
                </button>
                <button
                  onClick={() => setSafetyFilter('hospital')}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    safetyFilter === 'hospital'
                      ? 'bg-[#6DC067] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  병원
                </button>
                <button
                  onClick={() => setSafetyFilter('pharmacy')}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    safetyFilter === 'pharmacy'
                      ? 'bg-[#6DC067] text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  약국
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {safetyFilter !== 'pharmacy' &&
                hospitals.map((hospital) => (
                  <div
                    key={hospital.id}
                    className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-2xl transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">
                          {hospital.name}
                        </h3>
                        <span className="inline-block px-3 py-1 bg-[#6DC067]/10 text-[#6DC067] rounded-full text-xs font-medium">
                          {hospital.type || '병원'}
                        </span>
                      </div>
                      <div className="bg-gradient-to-br from-[#6DC067] to-[#50B848] p-3 rounded-xl">
                        <Heart size={24} className="text-white" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-start space-x-2 text-sm">
                        <MapPin size={16} className="text-[#6DC067] flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{hospital.address}</span>
                      </div>

                      {hospital.phone && (
                        <div className="flex items-center space-x-2 text-sm">
                          <Phone size={16} className="text-[#6DC067] flex-shrink-0" />
                          <span className="text-gray-700">{hospital.phone}</span>
                        </div>
                      )}

                      {typeof hospital.total_doctors === 'number' && hospital.total_doctors > 0 && (
                        <div className="flex items-center space-x-2 text-sm">
                          <Users size={16} className="text-[#6DC067] flex-shrink-0" />
                          <span className="text-gray-700">
                            의료진: <strong>{hospital.total_doctors}명</strong>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

              {safetyFilter !== 'hospital' &&
                pharmacies.map((pharmacy) => (
                  <div
                    key={pharmacy.id}
                    className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-2xl transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">
                          {pharmacy.name}
                        </h3>
                        <span className="inline-block px-3 py-1 bg-[#6DC067]/10 text-[#6DC067] rounded-full text-xs font-medium">
                          약국
                        </span>
                      </div>
                      <div className="bg-gradient-to-br from-[#6DC067] to-[#50B848] p-3 rounded-xl">
                        <Heart size={24} className="text-white" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-start space-x-2 text-sm">
                        <MapPin size={16} className="text-[#6DC067] flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700">{pharmacy.address}</span>
                      </div>

                      {pharmacy.phone && (
                        <div className="flex items-center space-x-2 text-sm">
                          <Phone size={16} className="text-[#6DC067] flex-shrink-0" />
                          <span className="text-gray-700">{pharmacy.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>

            {safetyFacilities.length === 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <Heart size={48} className="text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">등록된 안전시설이 없습니다.</p>
              </div>
            )}
          </div>
        )}

        {/* 편의시설 */}
        {activeCategory === 'amenities' && (
          <div>
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
              <h2 className="text-2xl font-bold text-[#34C3E0] mb-4">편의시설 안내</h2>
              <p className="text-gray-600">올림픽공원 내 편리한 방문을 위한 각종 편의시설입니다.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {convenientFacilities.map((facility) => {
                const Icon = getFacilityIcon(facility.type);
                return (
                  <div
                    key={facility.id}
                    className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-2xl transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">
                          {facility.location}
                        </h3>
                        <span className="inline-block px-3 py-1 bg-[#34C3E0]/10 text-[#34C3E0] rounded-full text-xs font-medium">
                          {facility.type}
                        </span>
                      </div>
                      <div className="bg-gradient-to-br from-[#6DC067] to-[#34C3E0] p-3 rounded-xl">
                        <Icon size={24} className="text-white" />
                      </div>
                    </div>

                    {facility.detail_location && (
                      <p className="text-gray-600 text-sm mb-3">
                        <strong>상세 위치:</strong> {facility.detail_location}
                      </p>
                    )}

                    {facility.note && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
                        {facility.note}
                      </div>
                    )}

                    {typeof facility.latitude === 'number' &&
                      typeof facility.longitude === 'number' && (
                        <div className="pt-3 mt-3 border-t border-gray-100">
                          <div className="flex items-center space-x-2 text-xs text-gray-500">
                            <MapPin size={12} />
                            <span>
                              {facility.latitude.toFixed(5)}, {facility.longitude.toFixed(5)}
                            </span>
                          </div>
                        </div>
                      )}
                  </div>
                );
              })}
            </div>

            {convenientFacilities.length === 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <Building2 size={48} className="text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">등록된 편의시설이 없습니다.</p>
              </div>
            )}
          </div>
        )}

        {/* FAQ */}
        {activeCategory === 'faq' && (
          <div>
            <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
              <h2 className="text-2xl font-bold text-[#00B259] mb-4">자주 묻는 질문</h2>
              <p className="text-gray-600">올림픽공원 이용에 관해 자주 묻는 질문과 답변입니다.</p>
            </div>

            <div className="space-y-4">
              {faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all"
                >
                  <button
                    onClick={() =>
                      setExpandedFaq(expandedFaq === faq.id ? null : faq.id)
                    }
                    className="w-full px-6 py-5 flex items-start justify-between text-left hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1 pr-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="inline-block px-3 py-1 bg-[#00B259]/10 text-[#00B259] rounded-full text-xs font-medium">
                          {faq.category}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-gray-800">{faq.question}</h3>
                    </div>
                    <ChevronDown
                      size={24}
                      className={`text-[#00B259] flex-shrink-0 transition-transform ${
                        expandedFaq === faq.id ? 'transform rotate-180' : ''
                      }`}
                    />
                  </button>
                  {expandedFaq === faq.id && (
                    <div className="px-6 pb-5 pt-2 border-t border-gray-100">
                      <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {faqs.length === 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                <HelpCircle size={48} className="text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">등록된 FAQ가 없습니다.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
