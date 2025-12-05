/*
  # Olympic Park Facilities Database Schema

  1. New Tables
    - shelters - Emergency shelter facilities
      - id (uuid, primary key)
      - name (text) - Shelter name
      - description (text) - Detailed description
      - latitude (numeric) - GPS latitude
      - longitude (numeric) - GPS longitude
      - capacity (integer) - Maximum capacity
      - rating (numeric) - Excellence rating (1-5)
      - created_at (timestamptz)
    
    - safety_facilities - Medical and safety facilities
      - id (uuid, primary key)
      - name (text) - Facility name
      - type (text) - hospital, pharmacy, or aed
      - description (text)
      - latitude (numeric)
      - longitude (numeric)
      - address (text)
      - phone (text)
      - created_at (timestamptz)
    
    - amenities - Convenience facilities
      - id (uuid, primary key)
      - name (text) - Amenity name
      - category (text) - restroom, parking, cafe, etc.
      - description (text)
      - latitude (numeric)
      - longitude (numeric)
      - created_at (timestamptz)
    
    - faq - Frequently asked questions
      - id (uuid, primary key)
      - question (text)
      - answer (text)
      - category (text) - shelter, safety, amenity, general
      - priority (integer) - Display order
      - created_at (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access (no authentication required for public information)
*/

-- Create shelters table
CREATE TABLE IF NOT EXISTS shelters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  latitude numeric NOT NULL,
  longitude numeric NOT NULL,
  capacity integer DEFAULT 0,
  rating numeric DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE shelters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view shelters"
  ON shelters
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Create safety_facilities table
CREATE TABLE IF NOT EXISTS safety_facilities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('hospital', 'pharmacy', 'aed')),
  description text DEFAULT '',
  latitude numeric NOT NULL,
  longitude numeric NOT NULL,
  address text DEFAULT '',
  phone text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE safety_facilities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view safety facilities"
  ON safety_facilities
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Create amenities table
CREATE TABLE IF NOT EXISTS amenities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  description text DEFAULT '',
  latitude numeric NOT NULL,
  longitude numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE amenities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view amenities"
  ON amenities
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Create faq table
CREATE TABLE IF NOT EXISTS faq (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  category text NOT NULL,
  priority integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE faq ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view faq"
  ON faq
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Insert sample FAQ data
INSERT INTO faq (question, answer, category, priority) VALUES
  ('화장실은 어디에 있나요?', '올림픽공원 내 주요 시설 근처에 화장실이 위치해 있습니다. 지도에서 편의시설 버튼을 클릭하여 확인하실 수 있습니다.', 'amenity', 1),
  ('가장 가까운 약국은 어디인가요?', '안전시설 메뉴에서 약국 정보를 확인하실 수 있습니다. 위치와 연락처가 표시됩니다.', 'safety', 2),
  ('대피시설은 어떻게 찾나요?', '지도 메뉴에서 대피시설 버튼을 클릭하시면 모든 대피시설 위치를 확인하실 수 있습니다.', 'shelter', 3),
  ('AED는 어디에 있나요?', 'AED(자동심장충격기)는 안전시설 카테고리에서 확인하실 수 있습니다. 긴급 상황 시 가장 가까운 AED 위치를 찾아보세요.', 'safety', 4),
  ('주차장은 어디에 있나요?', '올림픽공원에는 여러 주차장이 있습니다. 지도에서 편의시설을 선택하여 주차장 위치를 확인하세요.', 'amenity', 5)
ON CONFLICT DO NOTHING;