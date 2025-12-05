/*
  # Create Pharmacies Table

  1. New Tables
    - `pharmacies`
      - `id` (uuid, primary key)
      - `name` (text) - 약국명
      - `district` (text) - 읍면동
      - `address` (text) - 주소
      - `phone` (text) - 전화번호
      - `longitude` (numeric) - 경도
      - `latitude` (numeric) - 위도
      - `created_at` (timestamptz) - 생성일시
      - `updated_at` (timestamptz) - 수정일시

  2. Security
    - Enable RLS on `pharmacies` table
    - Add policy for public read access (약국 정보는 모든 사용자가 조회 가능)
    - Add policy for authenticated users to insert/update/delete

  3. Indexes
    - Add index on district for location-based queries
*/

CREATE TABLE IF NOT EXISTS pharmacies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  district text DEFAULT '',
  address text NOT NULL,
  phone text DEFAULT '',
  longitude numeric(10, 7),
  latitude numeric(10, 7),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE pharmacies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view pharmacies"
  ON pharmacies FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert pharmacies"
  ON pharmacies FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update pharmacies"
  ON pharmacies FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete pharmacies"
  ON pharmacies FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_pharmacies_district ON pharmacies(district);