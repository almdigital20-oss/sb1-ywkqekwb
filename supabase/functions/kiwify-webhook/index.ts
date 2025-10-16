import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const PLAN_DURATION_DAYS: Record<string, number> = {
  'monthly': 30,
  'semiannual': 180,
  'annual': 365,
};

interface KiwifyWebhookPayload {
  order_id: string;
  order_ref: string;
  order_status: string;
  product_id: string;
  product_name: string;
  customer: {
    email: string;
    name: string;
    cpf?: string;
  };
  approved_date?: number;
  payment: {
    method: string;
    status: string;
  };
  commissions: {
    total_value: number;
  };
  subscription?: {
    subscription_id: string;
    next_payment_date?: number;
    status: string;
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const payload: KiwifyWebhookPayload = await req.json();

    console.log('Received Kiwify webhook:', payload.order_status);

    await supabase.from('kiwify_webhooks').insert({
      order_id: payload.order_id,
      order_status: payload.order_status,
      event_data: payload as any,
      processed: false
    });

    if (payload.order_status === 'paid' || payload.order_status === 'approved') {
      await handlePaymentApproved(supabase, payload);
    } else if (payload.order_status === 'refused' || payload.order_status === 'refunded') {
      await handlePaymentRefused(supabase, payload);
    } else if (payload.subscription?.status === 'cancelled') {
      await handleSubscriptionCancelled(supabase, payload);
    }

    await supabase
      .from('kiwify_webhooks')
      .update({ processed: true })
      .eq('order_id', payload.order_id);

    return new Response(
      JSON.stringify({ received: true }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  } catch (error: any) {
    console.error('Webhook error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});

async function handlePaymentApproved(supabase: any, payload: KiwifyWebhookPayload) {
  console.log('Processing payment approved:', payload.order_id);

  const customerEmail = payload.customer.email;
  const customerName = payload.customer.name;
  const customerCpf = payload.customer.cpf || '';

  if (!customerEmail) {
    throw new Error('No customer email found');
  }

  const plan = detectPlanFromProductName(payload.product_name);

  if (!plan) {
    throw new Error(`Could not detect plan from product: ${payload.product_name}`);
  }

  const { data: existingUser } = await supabase
    .from('profiles')
    .select('id')
    .eq('email', customerEmail)
    .maybeSingle();

  if (existingUser) {
    const durationDays = PLAN_DURATION_DAYS[plan];
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + durationDays);

    await supabase
      .from('profiles')
      .update({
        kiwify_customer_id: payload.order_ref,
        subscription_status: 'active',
        subscription_plan: plan,
        subscription_end_date: endDate.toISOString().split('T')[0],
        payment_failed: false,
        payment_failed_date: null
      })
      .eq('id', existingUser.id);

    console.log('Updated existing user subscription');
  } else {
    const tempPassword = customerCpf || 'fitmanage123';

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: customerEmail,
      password: tempPassword,
      email_confirm: true,
      user_metadata: {
        full_name: customerName || customerEmail.split('@')[0],
        role: 'admin'
      }
    });

    if (authError) {
      console.error('Error creating user:', authError);
      throw authError;
    }

    const userId = authData.user.id;
    const durationDays = PLAN_DURATION_DAYS[plan];
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + durationDays);

    await supabase
      .from('profiles')
      .upsert({
        id: userId,
        email: customerEmail,
        full_name: customerName || customerEmail.split('@')[0],
        role: 'admin',
        kiwify_customer_id: payload.order_ref,
        subscription_status: 'active',
        subscription_plan: plan,
        subscription_end_date: endDate.toISOString().split('T')[0],
        payment_failed: false
      }, {
        onConflict: 'id'
      });

    console.log('Created new user with subscription');
  }

  await supabase.from('payment_history').insert({
    admin_id: existingUser?.id || null,
    student_id: null,
    subscription_id: null,
    amount: payload.commissions.total_value / 100,
    payment_date: payload.approved_date
      ? new Date(payload.approved_date * 1000).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0],
    payment_method: 'kiwify',
    status: 'paid',
    kiwify_order_id: payload.order_id,
    kiwify_subscription_id: payload.subscription?.subscription_id,
    notes: `Payment approved - Plan: ${plan} - Method: ${payload.payment.method}`
  });
}

async function handlePaymentRefused(supabase: any, payload: KiwifyWebhookPayload) {
  console.log('Processing payment refused:', payload.order_id);

  const customerEmail = payload.customer.email;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, subscription_plan')
    .eq('email', customerEmail)
    .maybeSingle();

  if (!profile) {
    console.log('Profile not found for email:', customerEmail);
    return;
  }

  if (profile.subscription_plan === 'lifetime') {
    console.log('Skipping payment failed for lifetime user');
    return;
  }

  await supabase
    .from('profiles')
    .update({
      subscription_status: 'past_due',
      payment_failed: true,
      payment_failed_date: new Date().toISOString()
    })
    .eq('id', profile.id);

  await supabase.from('payment_history').insert({
    admin_id: profile.id,
    student_id: null,
    subscription_id: null,
    amount: payload.commissions.total_value / 100,
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: 'kiwify',
    status: 'pending',
    kiwify_order_id: payload.order_id,
    notes: `Payment ${payload.order_status} - User notified`
  });

  console.log('Payment refused processed');
}

async function handleSubscriptionCancelled(supabase: any, payload: KiwifyWebhookPayload) {
  console.log('Processing subscription cancelled:', payload.subscription?.subscription_id);

  const customerEmail = payload.customer.email;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, subscription_plan')
    .eq('email', customerEmail)
    .maybeSingle();

  if (!profile) {
    console.log('Profile not found for email:', customerEmail);
    return;
  }

  if (profile.subscription_plan === 'lifetime') {
    console.log('Skipping cancellation for lifetime user');
    return;
  }

  await supabase
    .from('profiles')
    .update({
      subscription_status: 'canceled'
    })
    .eq('id', profile.id);

  console.log('Subscription cancellation processed');
}

function detectPlanFromProductName(productName: string): string | null {
  const nameLower = productName.toLowerCase();

  if (nameLower.includes('mensal') || nameLower.includes('monthly')) {
    return 'monthly';
  } else if (nameLower.includes('semestral') || nameLower.includes('semiannual')) {
    return 'semiannual';
  } else if (nameLower.includes('anual') || nameLower.includes('annual') || nameLower.includes('yearly')) {
    return 'annual';
  }

  return null;
}
