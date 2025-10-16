/*
  # Add Kiwify Integration Support

  1. Changes
    - Add kiwify_customer_id column to profiles table
    - Add kiwify_order_id and kiwify_subscription_id columns to payment_history table
    - Create kiwify_webhooks table for webhook logging
    - Drop stripe-specific columns and tables

  2. New Tables
    - `kiwify_webhooks`
      - `id` (uuid, primary key)
      - `order_id` (text, unique)
      - `order_status` (text)
      - `event_data` (jsonb)
      - `processed` (boolean)
      - `created_at` (timestamptz)

  3. Security
    - Enable RLS on kiwify_webhooks table
    - Add policy for service role access
*/

-- Add Kiwify customer ID to profiles (if not exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'kiwify_customer_id'
  ) THEN
    ALTER TABLE profiles ADD COLUMN kiwify_customer_id text;
  END IF;
END $$;

-- Add Kiwify payment fields to payment_history (if not exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'payment_history' AND column_name = 'kiwify_order_id'
  ) THEN
    ALTER TABLE payment_history ADD COLUMN kiwify_order_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'payment_history' AND column_name = 'kiwify_subscription_id'
  ) THEN
    ALTER TABLE payment_history ADD COLUMN kiwify_subscription_id text;
  END IF;
END $$;

-- Create kiwify_webhooks table for logging webhook events
CREATE TABLE IF NOT EXISTS kiwify_webhooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id text UNIQUE NOT NULL,
  order_status text NOT NULL,
  event_data jsonb NOT NULL,
  processed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on kiwify_webhooks
ALTER TABLE kiwify_webhooks ENABLE ROW LEVEL SECURITY;

-- Allow service role to manage webhook logs
CREATE POLICY "Service role can manage kiwify webhooks"
  ON kiwify_webhooks
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_kiwify_webhooks_order_id ON kiwify_webhooks(order_id);
CREATE INDEX IF NOT EXISTS idx_kiwify_webhooks_processed ON kiwify_webhooks(processed);
CREATE INDEX IF NOT EXISTS idx_profiles_kiwify_customer_id ON profiles(kiwify_customer_id);
CREATE INDEX IF NOT EXISTS idx_payment_history_kiwify_order_id ON payment_history(kiwify_order_id);

-- Drop Stripe webhook table if exists
DROP TABLE IF EXISTS stripe_webhooks CASCADE;
