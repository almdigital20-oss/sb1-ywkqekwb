/*
  # Create Exercise Library

  1. New Tables
    - `exercise_library`
      - `id` (uuid, primary key)
      - `admin_id` (uuid, foreign key to profiles)
      - `exercise_name` (text)
      - `muscle_group` (text)
      - `default_sets` (integer)
      - `default_reps` (text)
      - `default_rest_seconds` (integer)
      - `notes` (text, optional)
      - `created_at` (timestamp)
      
  2. Security
    - Enable RLS on `exercise_library` table
    - Add policy for admins to manage their own exercise library
    
  3. Notes
    - This table stores exercise templates that admins can reuse when creating workouts
    - Each admin has their own library of exercises
*/

CREATE TABLE IF NOT EXISTS exercise_library (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  exercise_name text NOT NULL,
  muscle_group text NOT NULL,
  default_sets integer DEFAULT 3,
  default_reps text DEFAULT '10',
  default_rest_seconds integer DEFAULT 60,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE exercise_library ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view own exercise library"
  ON exercise_library
  FOR SELECT
  TO authenticated
  USING (auth.uid() = admin_id);

CREATE POLICY "Admins can insert own exercises"
  ON exercise_library
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = admin_id);

CREATE POLICY "Admins can update own exercises"
  ON exercise_library
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = admin_id)
  WITH CHECK (auth.uid() = admin_id);

CREATE POLICY "Admins can delete own exercises"
  ON exercise_library
  FOR DELETE
  TO authenticated
  USING (auth.uid() = admin_id);
