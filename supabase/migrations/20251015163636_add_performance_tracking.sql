/*
  # Add Performance Tracking and Payment History

  1. New Tables
    - `payment_history`
      - Tracks all subscription payments
      - Links to subscriptions table
      - Records payment date, amount, method, and status
    
    - `workout_performance`
      - Tracks individual exercise performance during workouts
      - Records weight/load used, reps completed, notes
      - Helps track student progress over time
      
  2. New Indexes
    - Add index on exercise_library for faster admin queries
    - Add indexes on new tables for optimal performance
    
  3. Security
    - Enable RLS on all new tables
    - Add appropriate policies for admins and students
    
  4. Triggers
    - Add updated_at triggers where missing
*/

-- Create payment_history table
CREATE TABLE IF NOT EXISTS payment_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id uuid REFERENCES subscriptions(id) ON DELETE CASCADE NOT NULL,
  student_id uuid REFERENCES students(id) ON DELETE CASCADE NOT NULL,
  admin_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  amount numeric NOT NULL,
  payment_date date DEFAULT CURRENT_DATE NOT NULL,
  payment_method text DEFAULT 'cash',
  status text DEFAULT 'paid' CHECK (status IN ('paid', 'pending', 'cancelled')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create workout_performance table
CREATE TABLE IF NOT EXISTS workout_performance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_id uuid REFERENCES workouts(id) ON DELETE CASCADE NOT NULL,
  student_id uuid REFERENCES students(id) ON DELETE CASCADE NOT NULL,
  performed_date date DEFAULT CURRENT_DATE NOT NULL,
  weight_used numeric,
  reps_completed text,
  sets_completed integer,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Add index on exercise_library
CREATE INDEX IF NOT EXISTS idx_exercise_library_admin_id ON exercise_library(admin_id);
CREATE INDEX IF NOT EXISTS idx_exercise_library_name ON exercise_library(exercise_name);

-- Add indexes on payment_history
CREATE INDEX IF NOT EXISTS idx_payment_history_subscription_id ON payment_history(subscription_id);
CREATE INDEX IF NOT EXISTS idx_payment_history_student_id ON payment_history(student_id);
CREATE INDEX IF NOT EXISTS idx_payment_history_admin_id ON payment_history(admin_id);
CREATE INDEX IF NOT EXISTS idx_payment_history_date ON payment_history(payment_date);

-- Add indexes on workout_performance
CREATE INDEX IF NOT EXISTS idx_workout_performance_workout_id ON workout_performance(workout_id);
CREATE INDEX IF NOT EXISTS idx_workout_performance_student_id ON workout_performance(student_id);
CREATE INDEX IF NOT EXISTS idx_workout_performance_date ON workout_performance(performed_date);

-- Enable RLS
ALTER TABLE payment_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_performance ENABLE ROW LEVEL SECURITY;

-- RLS Policies for payment_history
CREATE POLICY "Admins can view own payment history"
  ON payment_history
  FOR SELECT
  TO authenticated
  USING (auth.uid() = admin_id);

CREATE POLICY "Admins can insert own payment history"
  ON payment_history
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = admin_id);

CREATE POLICY "Admins can update own payment history"
  ON payment_history
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = admin_id)
  WITH CHECK (auth.uid() = admin_id);

CREATE POLICY "Admins can delete own payment history"
  ON payment_history
  FOR DELETE
  TO authenticated
  USING (auth.uid() = admin_id);

-- RLS Policies for workout_performance
CREATE POLICY "Students can view own workout performance"
  ON workout_performance
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() IN (
      SELECT user_id FROM students WHERE id = workout_performance.student_id
    )
  );

CREATE POLICY "Students can insert own workout performance"
  ON workout_performance
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() IN (
      SELECT user_id FROM students WHERE id = workout_performance.student_id
    )
  );

CREATE POLICY "Admins can view all workout performance"
  ON workout_performance
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students 
      WHERE students.id = workout_performance.student_id 
      AND students.admin_id = auth.uid()
    )
  );

CREATE POLICY "Admins can insert workout performance"
  ON workout_performance
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM students 
      WHERE students.id = workout_performance.student_id 
      AND students.admin_id = auth.uid()
    )
  );

-- Add updated_at trigger function if not exists
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at where missing
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'update_subscriptions_updated_at'
  ) THEN
    CREATE TRIGGER update_subscriptions_updated_at
      BEFORE UPDATE ON subscriptions
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'update_daily_notes_updated_at'
  ) THEN
    CREATE TRIGGER update_daily_notes_updated_at
      BEFORE UPDATE ON daily_notes
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'update_profiles_updated_at'
  ) THEN
    CREATE TRIGGER update_profiles_updated_at
      BEFORE UPDATE ON profiles
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'update_students_updated_at'
  ) THEN
    CREATE TRIGGER update_students_updated_at
      BEFORE UPDATE ON students
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;
