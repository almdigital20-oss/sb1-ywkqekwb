import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface CreateStudentRequest {
  email: string;
  full_name: string;
  age?: number;
  goal?: string;
  general_notes?: string;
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
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Não autorizado');
    }

    const token = authHeader.replace('Bearer ', '');
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user: adminUser }, error: authError } = await supabaseAuth.auth.getUser(token);
    
    if (authError || !adminUser) {
      console.error('Auth error:', authError);
      throw new Error('Não autorizado');
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const { data: adminProfile, error: profileCheckError } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('id', adminUser.id)
      .single();

    if (profileCheckError || adminProfile?.role !== 'admin') {
      console.error('Profile check error:', profileCheckError);
      throw new Error('Apenas administradores podem criar alunos');
    }

    const requestData: CreateStudentRequest = await req.json();

    console.log('Creating user with email:', requestData.email);

    const { data: authData, error: createUserError } = await supabaseAdmin.auth.admin.createUser({
      email: requestData.email,
      password: 'alunos123',
      email_confirm: true,
      user_metadata: {
        full_name: requestData.full_name,
        role: 'student'
      }
    });

    if (createUserError) {
      console.error('Create user error:', createUserError);
      throw new Error(`Erro ao criar usuário: ${createUserError.message}`);
    }

    if (!authData || !authData.user) {
      throw new Error('Erro ao criar usuário: dados não retornados');
    }

    const userId = authData.user.id;
    console.log('User created with ID:', userId);

    await new Promise(resolve => setTimeout(resolve, 500));

    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .upsert({
        id: userId,
        email: requestData.email,
        full_name: requestData.full_name,
        role: 'student'
      }, {
        onConflict: 'id'
      });

    if (profileError) {
      console.error('Profile error:', profileError);
      throw new Error(`Erro ao criar perfil: ${profileError.message}`);
    }

    console.log('Profile created for user:', userId);

    const { data: studentData, error: studentError } = await supabaseAdmin
      .from('students')
      .insert({
        user_id: userId,
        admin_id: adminUser.id,
        full_name: requestData.full_name,
        email: requestData.email,
        age: requestData.age || null,
        goal: requestData.goal || '',
        general_notes: requestData.general_notes || '',
        is_active: true
      })
      .select()
      .single();

    if (studentError) {
      console.error('Student error:', studentError);
      throw new Error(`Erro ao criar aluno: ${studentError.message}`);
    }

    console.log('Student created:', studentData);

    return new Response(
      JSON.stringify({ success: true, student: studentData }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error: any) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Erro desconhecido' }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});
