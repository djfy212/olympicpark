/*
  # Create Convenient Facilities Table

  1. New Tables
    - `convenient_facilities`
      - `id` (uuid, primary key)
      - `type` (text) - 시설 구분 (예: 쓰레기통, 화장실, 음수대)
      - `location` (text) - 위치
      - `detail_location` (text) - 상세위치
      - `latitude` (numeric) - 위도
      - `longitude` (numeric) - 경도
      - `note` (text) - 비고
      - `created_at` (timestamptz) - 생성일시
      - `updated_at` (timestamptz) - 수정일시

  2. Security
    - Enable RLS on `convenient_facilities` table
    - Add policy for public read access (편의시설은 모든 사용자가 조회 가능)
    - Add policy for authenticated users to insert/update/delete

  3. Indexes
    - Add index on type for faster filtering
    - Add index on location for faster searching
*/

CREATE TABLE IF NOT EXISTS convenient_facilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  location text NOT NULL,
  detail_location text DEFAULT '',
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  note text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE convenient_facilities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view convenient facilities"
  ON convenient_facilities FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert convenient facilities"
  ON convenient_facilities FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update convenient facilities"
  ON convenient_facilities FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete convenient facilities"
  ON convenient_facilities FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_convenient_facilities_type ON convenient_facilities(type);
CREATE INDEX IF NOT EXISTS idx_convenient_facilities_location ON convenient_facilities(location);