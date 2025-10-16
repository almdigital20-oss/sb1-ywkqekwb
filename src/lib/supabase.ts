import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: 'admin' | 'student';
  stripe_customer_id?: string;
  subscription_status?: 'active' | 'inactive' | 'past_due' | 'canceled' | 'trialing';
  subscription_plan?: 'monthly' | 'semiannual' | 'annual' | 'lifetime';
  subscription_end_date?: string;
  payment_failed?: boolean;
  payment_failed_date?: string;
  created_at: string;
  updated_at: string;
};

export type Student = {
  id: string;
  user_id: string | null;
  admin_id: string;
  full_name: string;
  email: string;
  age?: number;
  goal: string;
  general_notes: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Workout = {
  id: string;
  student_id: string;
  admin_id: string;
  day_of_week: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
  exercise_name: string;
  muscle_group: string;
  sets: number;
  reps: string;
  rest_seconds: number;
  notes: string;
  order_index: number;
  created_at: string;
};

export type WorkoutCompletion = {
  id: string;
  workout_id: string;
  student_id: string;
  completed_date: string;
  created_at: string;
};

export type Subscription = {
  id: string;
  student_id: string;
  admin_id: string;
  amount: number;
  start_date: string;
  due_date: string;
  recurrence: 'monthly' | 'quarterly' | 'annual';
  status: 'active' | 'expired' | 'cancelled';
  created_at: string;
  updated_at: string;
};

export type WeightLog = {
  id: string;
  student_id: string;
  weight_kg: number;
  log_date: string;
  created_at: string;
};

export type DailyNote = {
  id: string;
  student_id: string;
  note_date: string;
  content: string;
  created_at: string;
  updated_at: string;
};

export type ExerciseLibrary = {
  id: string;
  admin_id: string;
  exercise_name: string;
  muscle_group: string;
  default_sets: number;
  default_reps: string;
  default_rest_seconds: number;
  notes: string;
  created_at: string;
};

export type PaymentHistory = {
  id: string;
  subscription_id: string;
  student_id: string;
  admin_id: string;
  amount: number;
  payment_date: string;
  payment_method: string;
  status: 'paid' | 'pending' | 'cancelled';
  notes: string;
  created_at: string;
};

export type WorkoutPerformance = {
  id: string;
  workout_id: string;
  student_id: string;
  performed_date: string;
  weight_used: number | null;
  reps_completed: string | null;
  sets_completed: number | null;
  notes: string;
  created_at: string;
};
