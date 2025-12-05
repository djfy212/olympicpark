import { supabase } from './supabase';
import type { Pharmacy, Hospital, ConvenientFacility, EarthquakeFacility, FAQ } from '../types/index';

// 공통: 에러 throw
function unwrap<T>(res: { data: T | null; error: any }) {
  if (res.error) throw res.error;
  return res.data as T;
}

export async function listPharmacies(district?: string) {
  let q = supabase.from('pharmacies').select('*').order('name', { ascending: true });
  if (district) q = q.eq('district', district);
  return unwrap<Pharmacy[]>(await q);
}

export async function listHospitals(params?: { district?: string; type?: string }) {
  let q = supabase.from('hospitals').select('*').order('name', { ascending: true });
  if (params?.district) q = q.eq('district', params.district);
  if (params?.type) q = q.eq('type', params.type);
  return unwrap<Hospital[]>(await q);
}

export async function listConvenients(type?: string) {
  let q = supabase.from('convenient_facilities').select('*').order('type', { ascending: true });
  if (type) q = q.eq('type', type);
  return unwrap<ConvenientFacility[]>(await q);
}

export async function listEarthquakeFacilities(grade?: string) {
  let q = supabase.from('earthquake_facilities').select('*').order('excellence_grade', { ascending: true });
  if (grade) q = q.eq('excellence_grade', grade);
  return unwrap<EarthquakeFacility[]>(await q);
}

export async function listFAQ(category?: string) {
  let q = supabase.from('faq').select('*').order('created_at', { ascending: false });
  if (category) q = q.eq('category', category);
  return unwrap<FAQ[]>(await q);
}
