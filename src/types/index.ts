export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  priority: number;
  created_at: string;
}

export interface ConvenientFacility {
  id: string;
  type: string;
  location: string;
  detail_location: string;
  latitude: number | null;
  longitude: number | null;
  note: string;
  created_at: string;
  updated_at: string;
}

export interface EarthquakeFacility {
  id: string;
  name: string;
  address: string;
  capacity: number;
  area: number;
  longitude: number | null;
  latitude: number | null;
  efficiency_e: number | null;
  excellence_score: number | null;
  excellence_grade: string;
  created_at: string;
  updated_at: string;
}

export interface Hospital {
  id: string;
  name: string;
  type: string;
  district: string;
  address: string;
  phone: string;
  website: string;
  total_doctors: number;
  general_doctors: number;
  interns: number;
  residents: number;
  specialists: number;
  dental_general: number;
  dental_interns: number;
  dental_residents: number;
  dental_specialists: number;
  oriental_general: number;
  oriental_interns: number;
  oriental_residents: number;
  oriental_specialists: number;
  midwives: number;
  longitude: number | null;
  latitude: number | null;
  created_at: string;
  updated_at: string;
}

export interface Pharmacy {
  id: string;
  name: string;
  district: string;
  address: string;
  phone: string;
  longitude: number | null;
  latitude: number | null;
  created_at: string;
  updated_at: string;
}
