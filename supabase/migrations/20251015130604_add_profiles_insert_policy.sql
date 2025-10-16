/*
  # Add INSERT policy for profiles table

  1. Changes
    - Add policy to allow users to insert their own profile on signup
    
  2. Security
    - Users can only insert their own profile (matching auth.uid())
*/

CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);
