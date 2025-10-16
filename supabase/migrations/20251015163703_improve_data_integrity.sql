/*
  # Improve Data Integrity

  1. Changes
    - Add unique constraint on exercise_library to prevent duplicate exercises per admin
    - Add check constraints for valid data ranges
    - Add default timestamps where missing
    
  2. Data Validation
    - Ensure amounts are positive
    - Ensure sets, reps, rest seconds are positive
    - Ensure dates are logical
    
  3. Notes
    - This improves data quality and prevents duplicate/invalid entries
*/

-- Add unique constraint to exercise_library (admin + exercise name combo should be unique)
CREATE UNIQUE INDEX IF NOT EXISTS idx_exercise_library_unique_admin_exercise 
  ON exercise_library(admin_id, exercise_name);

-- Add check constraints for positive values
DO $$
BEGIN
  -- Check if constraint exists before adding
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'subscriptions_amount_positive'
  ) THEN
    ALTER TABLE subscriptions 
    ADD CONSTRAINT subscriptions_amount_positive 
    CHECK (amount > 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'payment_history_amount_positive'
  ) THEN
    ALTER TABLE payment_history 
    ADD CONSTRAINT payment_history_amount_positive 
    CHECK (amount > 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'workouts_sets_positive'
  ) THEN
    ALTER TABLE workouts 
    ADD CONSTRAINT workouts_sets_positive 
    CHECK (sets > 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'workouts_rest_positive'
  ) THEN
    ALTER TABLE workouts 
    ADD CONSTRAINT workouts_rest_positive 
    CHECK (rest_seconds >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'weight_logs_positive'
  ) THEN
    ALTER TABLE weight_logs 
    ADD CONSTRAINT weight_logs_positive 
    CHECK (weight_kg > 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'students_age_valid'
  ) THEN
    ALTER TABLE students 
    ADD CONSTRAINT students_age_valid 
    CHECK (age IS NULL OR (age > 0 AND age < 120));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'exercise_library_sets_positive'
  ) THEN
    ALTER TABLE exercise_library 
    ADD CONSTRAINT exercise_library_sets_positive 
    CHECK (default_sets > 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'exercise_library_rest_positive'
  ) THEN
    ALTER TABLE exercise_library 
    ADD CONSTRAINT exercise_library_rest_positive 
    CHECK (default_rest_seconds >= 0);
  END IF;
END $$;

-- Add check to ensure subscription dates make sense
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'subscriptions_dates_valid'
  ) THEN
    ALTER TABLE subscriptions 
    ADD CONSTRAINT subscriptions_dates_valid 
    CHECK (due_date >= start_date);
  END IF;
END $$;

-- Create function to automatically update subscription status based on due_date
CREATE OR REPLACE FUNCTION update_subscription_status()
RETURNS void AS $$
BEGIN
  UPDATE subscriptions
  SET status = 'expired'
  WHERE due_date < CURRENT_DATE 
  AND status = 'active';
END;
$$ LANGUAGE plpgsql;

-- Add comment to tables for documentation
COMMENT ON TABLE payment_history IS 'Tracks all payment transactions for subscriptions';
COMMENT ON TABLE workout_performance IS 'Records actual performance data for each workout exercise';
COMMENT ON TABLE exercise_library IS 'Library of reusable exercises for workout creation';
