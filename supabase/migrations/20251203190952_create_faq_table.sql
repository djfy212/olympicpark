/*
  # Create FAQ Table

  1. New Tables
    - `faq`
      - `id` (uuid, primary key)
      - `category` (text) - FAQ 카테고리 (예: 올림픽공원, 한국체육산업개발)
      - `title` (text) - FAQ 제목
      - `content` (text) - FAQ 내용
      - `created_at` (timestamptz) - 생성일시
      - `updated_at` (timestamptz) - 수정일시

  2. Security
    - Enable RLS on `faq` table
    - Add policy for public read access (FAQ는 모든 사용자가 조회 가능)
    - Add policy for authenticated users to insert/update/delete
*/

CREATE TABLE IF NOT EXISTS faq (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE faq ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view FAQ"
  ON faq FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert FAQ"
  ON faq FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update FAQ"
  ON faq FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete FAQ"
  ON faq FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_faq_category ON faq(category);