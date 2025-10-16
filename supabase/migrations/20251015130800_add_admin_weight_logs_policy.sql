/*
  # Add admin policy for weight_logs

  1. Changes
    - Add policy to allow admins to insert weight logs for their students
    
  2. Security
    - Admins can only insert weight logs for students they manage
*/

CREATE POLICY "Admins can create weight logs for their students"
  ON weight_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    student_id IN (
      SELECT id FROM students WHERE admin_id = auth.uid()
    )
  );
