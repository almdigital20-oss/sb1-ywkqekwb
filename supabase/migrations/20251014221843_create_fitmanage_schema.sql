/*
  # FitManage Database Schema
  
  ## Overview
  Complete database schema for FitManage - a student and workout management system for personal trainers and gyms.
  
  ## New Tables
  
  ### 1. profiles
  Extends auth.users with additional user information and roles
  - `id` (uuid, primary key, references auth.users)
  - `email` (text, unique)
  - `full_name` (text)
  - `role` (text) - 'admin' or 'student'
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ### 2. students
  Stores student-specific information managed by admins
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles) - Links to the student's user account
  - `admin_id` (uuid, references profiles) - The admin/trainer managing this student
  - `full_name` (text)
  - `email` (text)
  - `age` (integer, optional)
  - `goal` (text) - Fitness goals (weight loss, muscle gain, etc.)
  - `general_notes` (text)
  - `is_active` (boolean)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ### 3. workouts
  Stores workout exercises assigned to students by day of week
  - `id` (uuid, primary key)
  - `student_id` (uuid, references students)
  - `admin_id` (uuid, references profiles)
  - `day_of_week` (text) - monday, tuesday, etc.
  - `exercise_name` (text)
  - `muscle_group` (text)
  - `sets` (integer)
  - `reps` (text) - Can be range like "8-12"
  - `rest_seconds` (integer)
  - `notes` (text)
  - `order_index` (integer) - For ordering exercises within a day
  - `created_at` (timestamptz)
  
  ### 4. workout_completions
  Tracks when students complete exercises
  - `id` (uuid, primary key)
  - `workout_id` (uuid, references workouts)
  - `student_id` (uuid, references students)
  - `completed_date` (date)
  - `created_at` (timestamptz)
  
  ### 5. subscriptions
  Manages student subscription/payment tracking
  - `id` (uuid, primary key)
  - `student_id` (uuid, references students)
  - `admin_id` (uuid, references profiles)
  - `amount` (decimal)
  - `start_date` (date)
  - `due_date` (date)
  - `recurrence` (text) - 'monthly', 'quarterly', 'annual'
  - `status` (text) - 'active', 'expired', 'cancelled'
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ### 6. weight_logs
  Student weight tracking over time
  - `id` (uuid, primary key)
  - `student_id` (uuid, references students)
  - `weight_kg` (decimal)
  - `log_date` (date)
  - `created_at` (timestamptz)
  
  ### 7. daily_notes
  Student's daily workout observations
  - `id` (uuid, primary key)
  - `student_id` (uuid, references students)
  - `note_date` (date)
  - `content` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  
  ## Security
  
  All tables have RLS enabled with appropriate policies:
  - Admins can manage all data for their students
  - Students can only view/edit their own data
  - Students can create weight logs and daily notes
  - Only admins can create/modify workouts and subscriptions
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'student')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create students table
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  admin_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  age integer,
  goal text DEFAULT '',
  general_notes text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view their students"
  ON students FOR SELECT
  TO authenticated
  USING (
    admin_id = auth.uid() OR
    user_id = auth.uid()
  );

CREATE POLICY "Admins can create students"
  ON students FOR INSERT
  TO authenticated
  WITH CHECK (
    admin_id = auth.uid() AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update their students"
  ON students FOR UPDATE
  TO authenticated
  USING (admin_id = auth.uid())
  WITH CHECK (admin_id = auth.uid());

CREATE POLICY "Admins can delete their students"
  ON students FOR DELETE
  TO authenticated
  USING (admin_id = auth.uid());

-- Create workouts table
CREATE TABLE IF NOT EXISTS workouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  admin_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  day_of_week text NOT NULL CHECK (day_of_week IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')),
  exercise_name text NOT NULL,
  muscle_group text NOT NULL,
  sets integer NOT NULL DEFAULT 3,
  reps text NOT NULL DEFAULT '10',
  rest_seconds integer NOT NULL DEFAULT 60,
  notes text DEFAULT '',
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view workouts"
  ON workouts FOR SELECT
  TO authenticated
  USING (
    admin_id = auth.uid() OR
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
  );

CREATE POLICY "Admins can create workouts"
  ON workouts FOR INSERT
  TO authenticated
  WITH CHECK (
    admin_id = auth.uid() AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update workouts"
  ON workouts FOR UPDATE
  TO authenticated
  USING (admin_id = auth.uid())
  WITH CHECK (admin_id = auth.uid());

CREATE POLICY "Admins can delete workouts"
  ON workouts FOR DELETE
  TO authenticated
  USING (admin_id = auth.uid());

-- Create workout_completions table
CREATE TABLE IF NOT EXISTS workout_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_id uuid NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  completed_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(workout_id, student_id, completed_date)
);

ALTER TABLE workout_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view own completions"
  ON workout_completions FOR SELECT
  TO authenticated
  USING (
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM students WHERE id = student_id AND admin_id = auth.uid())
  );

CREATE POLICY "Students can create own completions"
  ON workout_completions FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
  );

CREATE POLICY "Students can delete own completions"
  ON workout_completions FOR DELETE
  TO authenticated
  USING (
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
  );

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  admin_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount decimal(10,2) NOT NULL,
  start_date date NOT NULL,
  due_date date NOT NULL,
  recurrence text NOT NULL CHECK (recurrence IN ('monthly', 'quarterly', 'annual')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view subscriptions"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (
    admin_id = auth.uid() OR
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
  );

CREATE POLICY "Admins can create subscriptions"
  ON subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (
    admin_id = auth.uid() AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Admins can update subscriptions"
  ON subscriptions FOR UPDATE
  TO authenticated
  USING (admin_id = auth.uid())
  WITH CHECK (admin_id = auth.uid());

CREATE POLICY "Admins can delete subscriptions"
  ON subscriptions FOR DELETE
  TO authenticated
  USING (admin_id = auth.uid());

-- Create weight_logs table
CREATE TABLE IF NOT EXISTS weight_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  weight_kg decimal(5,2) NOT NULL,
  log_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(student_id, log_date)
);

ALTER TABLE weight_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view weight logs"
  ON weight_logs FOR SELECT
  TO authenticated
  USING (
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM students WHERE id = student_id AND admin_id = auth.uid())
  );

CREATE POLICY "Students can create own weight logs"
  ON weight_logs FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
  );

CREATE POLICY "Students can update own weight logs"
  ON weight_logs FOR UPDATE
  TO authenticated
  USING (student_id IN (SELECT id FROM students WHERE user_id = auth.uid()))
  WITH CHECK (student_id IN (SELECT id FROM students WHERE user_id = auth.uid()));

CREATE POLICY "Students can delete own weight logs"
  ON weight_logs FOR DELETE
  TO authenticated
  USING (student_id IN (SELECT id FROM students WHERE user_id = auth.uid()));

-- Create daily_notes table
CREATE TABLE IF NOT EXISTS daily_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  note_date date NOT NULL DEFAULT CURRENT_DATE,
  content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(student_id, note_date)
);

ALTER TABLE daily_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view daily notes"
  ON daily_notes FOR SELECT
  TO authenticated
  USING (
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM students WHERE id = student_id AND admin_id = auth.uid())
  );

CREATE POLICY "Students can create own daily notes"
  ON daily_notes FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id IN (SELECT id FROM students WHERE user_id = auth.uid())
  );

CREATE POLICY "Students can update own daily notes"
  ON daily_notes FOR UPDATE
  TO authenticated
  USING (student_id IN (SELECT id FROM students WHERE user_id = auth.uid()))
  WITH CHECK (student_id IN (SELECT id FROM students WHERE user_id = auth.uid()));

CREATE POLICY "Students can delete own daily notes"
  ON daily_notes FOR DELETE
  TO authenticated
  USING (student_id IN (SELECT id FROM students WHERE user_id = auth.uid()));

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_students_admin_id ON students(admin_id);
CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_workouts_student_id ON workouts(student_id);
CREATE INDEX IF NOT EXISTS idx_workouts_day_of_week ON workouts(day_of_week);
CREATE INDEX IF NOT EXISTS idx_workout_completions_student_id ON workout_completions(student_id);
CREATE INDEX IF NOT EXISTS idx_workout_completions_date ON workout_completions(completed_date);
CREATE INDEX IF NOT EXISTS idx_subscriptions_admin_id ON subscriptions(admin_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_due_date ON subscriptions(due_date);
CREATE INDEX IF NOT EXISTS idx_weight_logs_student_id ON weight_logs(student_id);
CREATE INDEX IF NOT EXISTS idx_daily_notes_student_id ON daily_notes(student_id);
CREATE INDEX IF NOT EXISTS idx_daily_notes_date ON daily_notes(note_date);