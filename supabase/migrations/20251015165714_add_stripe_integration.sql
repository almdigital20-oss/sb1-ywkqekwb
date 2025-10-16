/*
  # Add Stripe Integration Support

  1. Changes to profiles table
    - Add stripe_customer_id to track Stripe customer
    - Add subscription_status to track payment status
    - Add subscription_plan to track plan type
    - Add payment_failed flag for failed payments
    
  2. Changes to payment_history table
    - Add stripe_payment_id for tracking
    - Add stripe_invoice_id for reference
    
  3. New table: stripe_webhooks
    - Log all webhook events for debugging
    
  4. Security
    - Update RLS policies as needed
*/

-- Add Stripe-related columns to profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'stripe_customer_id'
  ) THEN
    ALTER TABLE profiles ADD COLUMN stripe_customer_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'subscription_status'
  ) THEN
    ALTER TABLE profiles ADD COLUMN subscription_status text DEFAULT 'inactive' 
      CHECK (subscription_status IN ('active', 'inactive', 'past_due', 'canceled', 'trialing'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'subscription_plan'
  ) THEN
    ALTER TABLE profiles ADD COLUMN subscription_plan text CHECK (subscription_plan IN ('monthly', 'semiannual', 'annual', 'lifetime'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'subscription_end_date'
  ) THEN
    ALTER TABLE profiles ADD COLUMN subscription_end_date date;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'payment_failed'
  ) THEN
    ALTER TABLE profiles ADD COLUMN payment_failed boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'payment_failed_date'
  ) THEN
    ALTER TABLE profiles ADD COLUMN payment_failed_date timestamptz;
  END IF;
END $$;

-- Add Stripe columns to payment_history
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payment_history' AND column_name = 'stripe_payment_id'
  ) THEN
    ALTER TABLE payment_history ADD COLUMN stripe_payment_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payment_history' AND column_name = 'stripe_invoice_id'
  ) THEN
    ALTER TABLE payment_history ADD COLUMN stripe_invoice_id text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'payment_history' AND column_name = 'stripe_subscription_id'
  ) THEN
    ALTER TABLE payment_history ADD COLUMN stripe_subscription_id text;
  END IF;
END $$;

-- Create stripe_webhooks table for logging
CREATE TABLE IF NOT EXISTS stripe_webhooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id text UNIQUE NOT NULL,
  event_type text NOT NULL,
  event_data jsonb NOT NULL,
  processed boolean DEFAULT false,
  error_message text,
  created_at timestamptz DEFAULT now()
);

-- Add index for faster webhook lookups
CREATE INDEX IF NOT EXISTS idx_stripe_webhooks_event_id ON stripe_webhooks(event_id);
CREATE INDEX IF NOT EXISTS idx_stripe_webhooks_event_type ON stripe_webhooks(event_type);
CREATE INDEX IF NOT EXISTS idx_stripe_webhooks_created_at ON stripe_webhooks(created_at);

-- Enable RLS on stripe_webhooks (admin only access)
ALTER TABLE stripe_webhooks ENABLE ROW LEVEL SECURITY;

-- Only system can write webhooks (no user policies needed for this table)
CREATE POLICY "Service role can manage webhooks"
  ON stripe_webhooks
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Update the admin user (administrador1) to have lifetime subscription
UPDATE profiles 
SET 
  subscription_status = 'active',
  subscription_plan = 'lifetime',
  payment_failed = false
WHERE email = 'administrador1@fitmanage.com.br';

-- Add comment for documentation
COMMENT ON TABLE stripe_webhooks IS 'Logs all Stripe webhook events for audit and debugging';
COMMENT ON COLUMN profiles.stripe_customer_id IS 'Stripe customer ID for payment tracking';
COMMENT ON COLUMN profiles.subscription_status IS 'Current subscription status from Stripe';
COMMENT ON COLUMN profiles.payment_failed IS 'Flag indicating if last payment attempt failed';
