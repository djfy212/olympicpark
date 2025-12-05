/*
  # Create Earthquake Facilities Table

  1. New Tables
    - `earthquake_facilities`
      - `id` (uuid, primary key)
      - `name` (text) - 시설명
      - `address` (text) - 도로명 주소
      - `capacity` (integer) - 수용가능인원
      - `area` (numeric) - 시설면적 (제곱미터)
      - `longitude` (numeric) - 경도
      - `latitude` (numeric) - 위도
      - `efficiency_e` (numeric) - 효율성 지표
      - `excellence_score` (numeric) - 우수성 점수
      - `excellence_grade` (text) - 우수성 등급 (A, B, C 등)
      - `created_at` (timestamptz) - 생성일시
      - `updated_at` (timestamptz) - 수정일시

  2. Security
    - Enable RLS on `earthquake_facilities` table
    - Add policy for public read access (대피시설은 모든 사용자가 조회 가능)
    - Add policy for authenticated users to insert/update/delete

  3. Indexes
    - Add index on excellence_grade for filtering
    - Add index on capacity for sorting
*/

CREATE TABLE IF NOT EXISTS earthquake_facilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL,
  capacity integer DEFAULT 0,
  area numeric(12, 2),
  longitude double precision,  -- 변경
  latitude  double precision,  -- 변경
  efficiency_e double precision,     -- 변경
  excellence_score double precision, -- 변경
  excellence_grade text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE earthquake_facilities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view earthquake facilities"
  ON earthquake_facilities FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert earthquake facilities"
  ON earthquake_facilities FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update earthquake facilities"
  ON earthquake_facilities FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete earthquake facilities"
  ON earthquake_facilities FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_earthquake_facilities_grade ON earthquake_facilities(excellence_grade);
CREATE INDEX IF NOT EXISTS idx_earthquake_facilities_capacity ON earthquake_facilities(capacity);