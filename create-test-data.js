import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://geyewuecsyfzosypdyfk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdleWV3dWVjc3lmem9zeXBkeWZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA0NjM5NjUsImV4cCI6MjA3NjAzOTk2NX0.PYNhOaldPSllxOJph7im8JqwSgrsVoBOBptRuY8-hSE';

const adminId = 'cd706d6f-90ab-457d-a958-8412e43fbefc';
const studentUserId = '96ba30ee-420e-4e08-ba7f-9e7338e4e93e';

async function createTestData() {
  console.log('🚀 Criando dados de teste...\n');

  // Login como admin para criar os dados
  const supabaseAdmin = createClient(supabaseUrl, supabaseAnonKey);
  const { error: loginError } = await supabaseAdmin.auth.signInWithPassword({
    email: 'admin@fitmanage.com',
    password: 'admin123'
  });

  if (loginError) {
    console.error('❌ Erro ao fazer login como admin:', loginError.message);
    return;
  }

  console.log('✅ Login como admin realizado');

  console.log('\n📊 Criando perfis...');

  // Verificar se perfis já existem
  const { data: existingProfiles } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .in('id', [adminId, studentUserId]);

  if (!existingProfiles || existingProfiles.length === 0) {
    const { error: profilesError } = await supabaseAdmin
      .from('profiles')
      .insert([
        { id: adminId, email: 'admin@fitmanage.com', full_name: 'Administrador', role: 'admin' },
        { id: studentUserId, email: 'aluno@fitmanage.com', full_name: 'João Silva', role: 'student' }
      ]);

    if (profilesError) {
      console.error('❌ Erro ao criar perfis:', profilesError.message);
      return;
    }
    console.log('✅ Perfis criados');
  } else {
    console.log('✅ Perfis já existem');
  }

  console.log('\n👥 Criando registro de aluno...');

  // Verificar se aluno já existe
  const { data: existingStudent } = await supabaseAdmin
    .from('students')
    .select('id')
    .eq('user_id', studentUserId)
    .maybeSingle();

  let studentRecordId;

  if (!existingStudent) {
    const { data: studentRecord, error: studentRecordError } = await supabaseAdmin
      .from('students')
      .insert({
        user_id: studentUserId,
        admin_id: adminId,
        full_name: 'João Silva',
        email: 'aluno@fitmanage.com',
        age: 25,
        goal: 'Hipertrofia',
        general_notes: 'Aluno motivado e dedicado aos treinos',
        is_active: true
      })
      .select()
      .single();

    if (studentRecordError) {
      console.error('❌ Erro ao criar registro de aluno:', studentRecordError.message);
      return;
    }

    studentRecordId = studentRecord.id;
    console.log('✅ Registro de aluno criado:', studentRecordId);
  } else {
    studentRecordId = existingStudent.id;
    console.log('✅ Registro de aluno já existe:', studentRecordId);
  }

  console.log('\n💪 Criando treinos...');

  // Verificar se já existem treinos
  const { data: existingWorkouts } = await supabaseAdmin
    .from('workouts')
    .select('id')
    .eq('student_id', studentRecordId);

  if (!existingWorkouts || existingWorkouts.length === 0) {
    const workouts = [
      // Segunda - Peito/Tríceps
      { day: 'monday', exercise: 'Supino Reto', muscle: 'Peito', sets: 4, reps: '8-10', rest: 90, notes: 'Técnica correta', order: 0 },
      { day: 'monday', exercise: 'Supino Inclinado', muscle: 'Peito', sets: 3, reps: '10-12', rest: 60, notes: '', order: 1 },
      { day: 'monday', exercise: 'Crucifixo Inclinado', muscle: 'Peito', sets: 3, reps: '12-15', rest: 60, notes: '', order: 2 },
      { day: 'monday', exercise: 'Tríceps Testa', muscle: 'Tríceps', sets: 3, reps: '12', rest: 60, notes: '', order: 3 },
      { day: 'monday', exercise: 'Tríceps Corda', muscle: 'Tríceps', sets: 3, reps: '15', rest: 45, notes: '', order: 4 },

      // Terça - Pernas
      { day: 'tuesday', exercise: 'Agachamento', muscle: 'Pernas', sets: 4, reps: '8-10', rest: 120, notes: 'Até paralelo', order: 0 },
      { day: 'tuesday', exercise: 'Leg Press 45°', muscle: 'Pernas', sets: 4, reps: '12-15', rest: 90, notes: '', order: 1 },
      { day: 'tuesday', exercise: 'Cadeira Extensora', muscle: 'Quadríceps', sets: 3, reps: '15', rest: 60, notes: '', order: 2 },
      { day: 'tuesday', exercise: 'Mesa Flexora', muscle: 'Posterior', sets: 3, reps: '12', rest: 60, notes: '', order: 3 },
      { day: 'tuesday', exercise: 'Panturrilha', muscle: 'Panturrilha', sets: 4, reps: '20', rest: 45, notes: '', order: 4 },

      // Quarta - Costas/Bíceps
      { day: 'wednesday', exercise: 'Remada Curvada', muscle: 'Costas', sets: 4, reps: '8-10', rest: 90, notes: '', order: 0 },
      { day: 'wednesday', exercise: 'Barra Fixa', muscle: 'Dorsal', sets: 4, reps: '8-10', rest: 90, notes: 'Peso adicional', order: 1 },
      { day: 'wednesday', exercise: 'Puxada Frontal', muscle: 'Dorsal', sets: 3, reps: '10-12', rest: 60, notes: '', order: 2 },
      { day: 'wednesday', exercise: 'Remada Cavalinho', muscle: 'Costas', sets: 3, reps: '12', rest: 60, notes: '', order: 3 },
      { day: 'wednesday', exercise: 'Rosca Direta', muscle: 'Bíceps', sets: 3, reps: '12', rest: 60, notes: '', order: 4 },
      { day: 'wednesday', exercise: 'Rosca Martelo', muscle: 'Bíceps', sets: 3, reps: '12', rest: 60, notes: '', order: 5 },

      // Quinta - Ombros
      { day: 'thursday', exercise: 'Desenvolvimento com Barra', muscle: 'Ombros', sets: 4, reps: '8-10', rest: 90, notes: '', order: 0 },
      { day: 'thursday', exercise: 'Elevação Lateral', muscle: 'Ombros', sets: 3, reps: '12-15', rest: 60, notes: '', order: 1 },
      { day: 'thursday', exercise: 'Elevação Frontal', muscle: 'Ombros', sets: 3, reps: '12', rest: 60, notes: '', order: 2 },
      { day: 'thursday', exercise: 'Crucifixo Inverso', muscle: 'Ombro Posterior', sets: 3, reps: '15', rest: 60, notes: '', order: 3 },
      { day: 'thursday', exercise: 'Encolhimento', muscle: 'Trapézio', sets: 3, reps: '15', rest: 60, notes: '', order: 4 },

      // Sexta - Pernas/Posterior
      { day: 'friday', exercise: 'Stiff', muscle: 'Posterior', sets: 4, reps: '10-12', rest: 90, notes: 'Costas retas', order: 0 },
      { day: 'friday', exercise: 'Avanço com Halteres', muscle: 'Pernas', sets: 3, reps: '12', rest: 60, notes: '', order: 1 },
      { day: 'friday', exercise: 'Cadeira Abdutora', muscle: 'Glúteos', sets: 3, reps: '15', rest: 60, notes: '', order: 2 },
      { day: 'friday', exercise: 'Cadeira Adutora', muscle: 'Interno Coxa', sets: 3, reps: '15', rest: 60, notes: '', order: 3 },
      { day: 'friday', exercise: 'Panturrilha em Pé', muscle: 'Panturrilha', sets: 4, reps: '20', rest: 45, notes: '', order: 4 }
    ];

    const workoutInserts = workouts.map(w => ({
      student_id: studentRecordId,
      admin_id: adminId,
      day_of_week: w.day,
      exercise_name: w.exercise,
      muscle_group: w.muscle,
      sets: w.sets,
      reps: w.reps,
      rest_seconds: w.rest,
      notes: w.notes,
      order_index: w.order
    }));

    const { error: workoutsError } = await supabaseAdmin
      .from('workouts')
      .insert(workoutInserts);

    if (workoutsError) {
      console.error('❌ Erro ao criar treinos:', workoutsError.message);
      return;
    }

    console.log('✅ 26 exercícios criados');
  } else {
    console.log('✅ Treinos já existem');
  }

  console.log('\n💳 Criando assinatura...');

  // Verificar se já existe assinatura
  const { data: existingSubscription } = await supabaseAdmin
    .from('subscriptions')
    .select('id')
    .eq('student_id', studentRecordId)
    .maybeSingle();

  if (!existingSubscription) {
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 25);
    const dueDate = new Date(today);
    dueDate.setDate(today.getDate() + 5);

    const { error: subscriptionError } = await supabaseAdmin
      .from('subscriptions')
      .insert({
        student_id: studentRecordId,
        admin_id: adminId,
        amount: 150.00,
        start_date: startDate.toISOString().split('T')[0],
        due_date: dueDate.toISOString().split('T')[0],
        recurrence: 'monthly',
        status: 'active'
      });

    if (subscriptionError) {
      console.error('❌ Erro ao criar assinatura:', subscriptionError.message);
      return;
    }

    console.log('✅ Assinatura criada (vence em 5 dias)');
  } else {
    console.log('✅ Assinatura já existe');
  }

  console.log('\n⚖️ Criando registros de peso...');

  // Verificar se já existem registros de peso
  const { data: existingWeights } = await supabaseAdmin
    .from('weight_logs')
    .select('id')
    .eq('student_id', studentRecordId);

  if (!existingWeights || existingWeights.length === 0) {
    const today = new Date();
    const weightLogs = [
      { days: 30, weight: 82.5 },
      { days: 23, weight: 81.8 },
      { days: 16, weight: 81.2 },
      { days: 9, weight: 80.5 },
      { days: 2, weight: 80.0 }
    ];

    const weightInserts = weightLogs.map(log => {
      const logDate = new Date(today);
      logDate.setDate(today.getDate() - log.days);
      return {
        student_id: studentRecordId,
        weight_kg: log.weight,
        log_date: logDate.toISOString().split('T')[0]
      };
    });

    const { error: weightError } = await supabaseAdmin
      .from('weight_logs')
      .insert(weightInserts);

    if (weightError) {
      console.error('❌ Erro ao criar registros de peso:', weightError.message);
      return;
    }

    console.log('✅ 5 registros de peso criados');
  } else {
    console.log('✅ Registros de peso já existem');
  }

  console.log('\n🎉 SUCESSO! Tudo pronto!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📋 CREDENCIAIS DE ACESSO:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('👔 Admin:');
  console.log('   Email: admin@fitmanage.com');
  console.log('   Senha: admin123');
  console.log('');
  console.log('🎓 Aluno:');
  console.log('   Email: aluno@fitmanage.com');
  console.log('   Senha: aluno123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  await supabaseAdmin.auth.signOut();
}

createTestData().catch(console.error);
