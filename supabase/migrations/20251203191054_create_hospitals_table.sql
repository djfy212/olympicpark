/*
  # Create Hospitals Table

  1. New Tables
    - `hospitals`
      - `id` (uuid, primary key)
      - `name` (text) - 병원명
      - `type` (text) - 종별 (병원, 치과의원 등)
      - `district` (text) - 읍면동
      - `address` (text) - 주소
      - `phone` (text) - 전화번호
      - `website` (text) - 병원 홈페이지
      - `total_doctors` (numeric) - 총 의사수
      - `general_doctors` (numeric) - 의과 일반의 인원수
      - `interns` (numeric) - 의과 인턴 인원수
      - `residents` (numeric) - 의과 레지던트 인원수
      - `specialists` (numeric) - 의과 전문의 인원수
      - `dental_general` (numeric) - 치과 일반의 인원수
      - `dental_interns` (numeric) - 치과 인턴 인원수
      - `dental_residents` (numeric) - 치과 레지던트 인원수
      - `dental_specialists` (numeric) - 치과 전문의 인원수
      - `oriental_general` (numeric) - 한방 일반의 인원수
      - `oriental_interns` (numeric) - 한방 인턴 인원수
      - `oriental_residents` (numeric) - 한방 레지던트 인원수
      - `oriental_specialists` (numeric) - 한방 전문의 인원수
      - `midwives` (numeric) - 조산사 인원수
      - `longitude` (numeric) - 경도
      - `latitude` (numeric) - 위도
      - `created_at` (timestamptz) - 생성일시
      - `updated_at` (timestamptz) - 수정일시

  2. Security
    - Enable RLS on `hospitals` table
    - Add policy for public read access (병원 정보는 모든 사용자가 조회 가능)
    - Add policy for authenticated users to insert/update/delete

  3. Indexes
    - Add index on type for filtering
    - Add index on district for location-based queries
*/

CREATE TABLE IF NOT EXISTS hospitals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text DEFAULT '',
  district text DEFAULT '',
  address text NOT NULL,
  phone text DEFAULT '',
  website text DEFAULT '',
  total_doctors numeric DEFAULT 0,
  general_doctors numeric DEFAULT 0,
  interns numeric DEFAULT 0,
  residents numeric DEFAULT 0,
  specialists numeric DEFAULT 0,
  dental_general numeric DEFAULT 0,
  dental_interns numeric DEFAULT 0,
  dental_residents numeric DEFAULT 0,
  dental_specialists numeric DEFAULT 0,
  oriental_general numeric DEFAULT 0,
  oriental_interns numeric DEFAULT 0,
  oriental_residents numeric DEFAULT 0,
  oriental_specialists numeric DEFAULT 0,
  midwives numeric DEFAULT 0,
  longitude numeric(10, 7),
  latitude numeric(10, 7),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE hospitals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view hospitals"
  ON hospitals FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert hospitals"
  ON hospitals FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update hospitals"
  ON hospitals FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete hospitals"
  ON hospitals FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_hospitals_type ON hospitals(type);
CREATE INDEX IF NOT EXISTS idx_hospitals_district ON hospitals(district);