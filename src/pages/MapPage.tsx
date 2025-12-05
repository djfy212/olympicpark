// src/pages/MapPage.tsx

import { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Heart,
  Building2,
  Stethoscope,
  Pill,
} from 'lucide-react';

import { supabase } from '../lib/supabase';
import type {
  EarthquakeFacility,
  ConvenientFacility,
  Hospital,
  Pharmacy,
} from '../types';

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    kakao: any;
  }
}

type FacilityData =
  | EarthquakeFacility
  | Hospital
  | Pharmacy
  | ConvenientFacility;

type SafetyItem =
  | (Hospital & { uiType: 'hospital' })
  | (Pharmacy & { uiType: 'pharmacy' });

type SelectedItem =
  | (EarthquakeFacility & { uiType: 'shelter' })
  | SafetyItem
  | (ConvenientFacility & { uiType: 'amenity' });

const OLYMPIC_PARK_CENTER = { lat: 37.5206868, lng: 127.1214941 };

export default function MapPage() {
  const [shelters, setShelters] = useState<EarthquakeFacility[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [amenities, setAmenities] = useState<ConvenientFacility[]>([]);

  const [activeFilters, setActiveFilters] = useState({
    shelters: true,
    safety: true,
    amenities: true,
  });
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null);

  const mapElement = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstance = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersRef = useRef<any[]>([]);

  // 1. Supabase 데이터 로드
  useEffect(() => {
    const loadData = async () => {
      const [sheltersRes, hospitalsRes, pharmaciesRes, amenitiesRes] =
        await Promise.all([
          supabase.from('earthquake_facilities').select('*'),
          supabase.from('hospitals').select('*'),
          supabase.from('pharmacies').select('*'),
          supabase.from('convenient_facilities').select('*'),
        ]);

      if (sheltersRes.data) setShelters(sheltersRes.data);
      if (hospitalsRes.data) setHospitals(hospitalsRes.data);
      if (pharmaciesRes.data) setPharmacies(pharmaciesRes.data);
      if (amenitiesRes.data) setAmenities(amenitiesRes.data);
    };

    loadData();
  }, []);

  // 2. 지도 초기화 (index.html에서 sdk.js를 이미 로드했다고 가정)
  useEffect(() => {
    const initMap = () => {
      if (!mapElement.current || !window.kakao || !window.kakao.maps) return;
      if (mapInstance.current) return;

      const options = {
        center: new window.kakao.maps.LatLng(
          OLYMPIC_PARK_CENTER.lat,
          OLYMPIC_PARK_CENTER.lng
        ),
        level: 3,
      };

      mapInstance.current = new window.kakao.maps.Map(
        mapElement.current,
        options
      );
      console.log('✅ Kakao map initialized');
    };

    if (window.kakao && window.kakao.maps) {
      window.kakao.maps.load(initMap);
    }
  }, []);

  // 3. 마커 업데이트
  useEffect(() => {
    if (!mapInstance.current || !window.kakao) return;

    // 기존 마커 제거
    markersRef.current.forEach((overlay) => overlay.setMap(null));
    markersRef.current = [];

    const createMarker = (
      lat: number,
      lng: number,
      color: string,
      item: FacilityData,
      uiType: string
    ) => {
      const content = document.createElement('div');
      content.style.cursor = 'pointer';
      content.innerHTML = `
        <div style="
          width: 24px; height: 24px; background-color: ${color}; 
          border: 3px solid white; border-radius: 50%; 
          box-shadow: 0 2px 5px rgba(0,0,0,0.3);
          display: flex; justify-content: center; align-items: center;
        ">
          <div style="width: 6px; height: 6px; background-color: white; border-radius: 50%;"></div>
        </div>`;

      content.addEventListener('click', () => {
        if (uiType === 'shelter')
          setSelectedItem({ ...(item as EarthquakeFacility), uiType: 'shelter' });
        else if (uiType === 'hospital')
          setSelectedItem({ ...(item as Hospital), uiType: 'hospital' });
        else if (uiType === 'pharmacy')
          setSelectedItem({ ...(item as Pharmacy), uiType: 'pharmacy' });
        else if (uiType === 'amenity')
          setSelectedItem({
            ...(item as ConvenientFacility),
            uiType: 'amenity',
          });
      });

      const overlay = new window.kakao.maps.CustomOverlay({
        position: new window.kakao.maps.LatLng(lat, lng),
        content: content,
        map: mapInstance.current,
        yAnchor: 0.5,
      });

      markersRef.current.push(overlay);
    };

    if (activeFilters.shelters) {
      shelters.forEach(
        (item) =>
          item.latitude &&
          item.longitude &&
          createMarker(item.latitude, item.longitude, '#00B259', item, 'shelter')
      );
    }

    if (activeFilters.safety) {
      hospitals.forEach(
        (item) =>
          item.latitude &&
          item.longitude &&
          createMarker(item.latitude, item.longitude, '#6DC067', item, 'hospital')
      );
      pharmacies.forEach(
        (item) =>
          item.latitude &&
          item.longitude &&
          createMarker(item.latitude, item.longitude, '#6DC067', item, 'pharmacy')
      );
    }

    if (activeFilters.amenities) {
      amenities.forEach(
        (item) =>
          item.latitude &&
          item.longitude &&
          createMarker(item.latitude, item.longitude, '#34C3E0', item, 'amenity')
      );
    }
  }, [activeFilters, shelters, hospitals, pharmacies, amenities]);

  const toggleFilter = (filter: keyof typeof activeFilters) => {
    setActiveFilters((prev) => ({ ...prev, [filter]: !prev[filter] }));
  };

  const safetyCount = hospitals.length + pharmacies.length;
  const filters = [
    {
      id: 'shelters',
      label: '대피시설',
      icon: Shield,
      color: 'bg-[#00B259]',
      count: shelters.length,
    },
    {
      id: 'safety',
      label: '안전시설',
      icon: Heart,
      color: 'bg-[#6DC067]',
      count: safetyCount,
    },
    {
      id: 'amenities',
      label: '편의시설',
      icon: Building2,
      color: 'bg-[#34C3E0]',
      count: amenities.length,
    },
  ];

  return (
    <div className="h-[calc(100vh-64px)] bg-gradient-to-br from-[#F0F9F6] to-[#E8F5F1] overflow-hidden flex flex-col">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full h-full flex flex-col">
        {/* 헤더 영역 */}
        <div className="shrink-0 mb-6">
          <h1 className="text-4xl font-bold text-[#00B259] mb-6">시설 지도</h1>
          <div className="flex flex-wrap gap-3">
            {filters.map((filter) => {
              const Icon = filter.icon;
              const isActive =
                activeFilters[filter.id as keyof typeof activeFilters];
              return (
                <button
                  key={filter.id}
                  onClick={() =>
                    toggleFilter(filter.id as keyof typeof activeFilters)
                  }
                  className={`px-6 py-3 rounded-xl flex items-center space-x-2 transition-all shadow-lg ${
                    isActive
                      ? `${filter.color} text-white`
                      : 'bg-white text-gray-600'
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{filter.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      isActive ? 'bg-white/30' : 'bg-gray-200'
                    }`}
                  >
                    {filter.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 메인 콘텐츠 그리드 */}
        <div className="flex-1 grid lg:grid-cols-3 gap-6 min-h-0">
          {/* 지도 영역 */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl overflow-hidden relative border border-gray-100 h-full">
            <div
              ref={mapElement}
              style={{ width: '100%', height: '100%' }}
            />
          </div>

          {/* 목록 영역 */}
          <div className="h-full flex flex-col min-h-0">
            <div className="bg-white rounded-2xl shadow-xl flex-1 overflow-hidden flex flex-col h-full">
              <div className="p-6 pb-2 shrink-0">
                <h2 className="text-xl font-bold text-[#00B259] mb-4">
                  {selectedItem ? '시설 상세 정보' : '시설 목록'}
                </h2>
              </div>

              <div className="flex-1 overflow-y-auto px-6 pb-6 custom-scrollbar">
                {selectedItem ? (
                  // 선택된 시설 상세 보기
                  <div className="space-y-4">
                    <button
                      onClick={() => setSelectedItem(null)}
                      className="text-[#00B259] text-sm hover:underline font-medium"
                    >
                      ← 목록으로 돌아가기
                    </button>
                    <div className="bg-[#F8FDFB] p-4 rounded-xl border border-[#E0F2EB]">
                      <h3 className="font-bold text-lg text-gray-800 mb-2">
                        {selectedItem.uiType === 'amenity'
                          ? selectedItem.type
                          : selectedItem.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {selectedItem.uiType === 'amenity'
                          ? selectedItem.location
                          : selectedItem.address}
                      </p>
                    </div>
                  </div>
                ) : (
                  // ✅ 시설 목록 (대피시설 + 안전시설 + 편의시설)
                  <div className="space-y-3">
                    {/* 대피시설 */}
                    {activeFilters.shelters &&
                      shelters.map((item) => (
                        <button
                          key={item.id}
                          onClick={() =>
                            setSelectedItem({ ...item, uiType: 'shelter' })
                          }
                          className="w-full text-left p-3 rounded-xl bg-[#F0F9F6] border border-[#00B259]/20 hover:bg-[#00B259]/10 transition-colors"
                        >
                          <div className="flex items-center space-x-2">
                            <Shield
                              size={14}
                              className="text-[#00B259]"
                            />
                            <span className="font-medium text-gray-800">
                              {item.name}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {item.address}
                          </p>
                        </button>
                      ))}

                    {/* 안전시설 (병원 + 약국) */}
                    {activeFilters.safety && (
                      <>
                        {hospitals.map((item) => (
                          <button
                            key={`hospital-${item.id}`}
                            onClick={() =>
                              setSelectedItem({
                                ...item,
                                uiType: 'hospital',
                              })
                            }
                            className="w-full text-left p-3 rounded-xl bg-[#F8FBF3] border border-[#6DC067]/20 hover:bg-[#6DC067]/10 transition-colors"
                          >
                            <div className="flex items-center space-x-2">
                              <Stethoscope
                                size={14}
                                className="text-[#6DC067]"
                              />
                              <span className="font-medium text-gray-800">
                                {item.name}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                              {item.address}
                            </p>
                          </button>
                        ))}

                        {pharmacies.map((item) => (
                          <button
                            key={`pharmacy-${item.id}`}
                            onClick={() =>
                              setSelectedItem({
                                ...item,
                                uiType: 'pharmacy',
                              })
                            }
                            className="w-full text-left p-3 rounded-xl bg-[#F8FBF3] border border-[#6DC067]/20 hover:bg-[#6DC067]/10 transition-colors"
                          >
                            <div className="flex items-center space-x-2">
                              <Pill
                                size={14}
                                className="text-[#6DC067]"
                              />
                              <span className="font-medium text-gray-800">
                                {item.name}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                              {item.address}
                            </p>
                          </button>
                        ))}
                      </>
                    )}

                    {/* 편의시설 */}
                    {activeFilters.amenities &&
                      amenities.map((item) => (
                        <button
                          key={item.id}
                          onClick={() =>
                            setSelectedItem({ ...item, uiType: 'amenity' })
                          }
                          className="w-full text-left p-3 rounded-xl bg-[#F0F7FB] border border-[#34C3E0]/20 hover:bg-[#34C3E0]/10 transition-colors"
                        >
                          <div className="flex items-center space-x-2">
                            <Building2
                              size={14}
                              className="text-[#34C3E0]"
                            />
                            <span className="font-medium text-gray-800">
                              {item.type}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {item.location}
                          </p>
                        </button>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
