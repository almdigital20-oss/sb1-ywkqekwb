import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://geyewuecsyfzosypdyfk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdleWV3dWVjc3lmem9zeXBkeWZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA0NjM5NjUsImV4cCI6MjA3NjAzOTk2NX0.PYNhOaldPSllxOJph7im8JqwSgrsVoBOBptRuY8-hSE';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function createUsers() {
  console.log('🚀 Criando usuários...\n');

  // Criar Admin
  console.log('📝 Criando admin...');
  const { data: adminData, error: adminError } = await supabase.auth.signUp({
    email: 'admin@fitmanage.com',
    password: 'admin123',
    options: {
      data: {
        full_name: 'Administrador',
        role: 'admin'
      }
    }
  });

  if (adminError) {
    console.error('❌ Erro ao criar admin:', adminError.message);
    return;
  }

  const adminId = adminData.user?.id;
  console.log('✅ Admin criado:', adminId);

  // Criar Aluno
  console.log('\n📝 Criando aluno...');
  const { data: studentData, error: studentError } = await supabase.auth.signUp({
    email: 'aluno@fitmanage.com',
    password: 'aluno123',
    options: {
      data: {
        full_name: 'João Silva',
        role: 'student'
      }
    }
  });

  if (studentError) {
    console.error('❌ Erro ao criar aluno:', studentError.message);
    return;
  }

  const studentUserId = studentData.user?.id;
  console.log('✅ Aluno criado:', studentUserId);

  if (!adminId || !studentUserId) {
    console.error('❌ Erro: IDs de usuários não foram obtidos');
    return;
  }

  console.log('\n📊 Criando perfis...');

  // Criar perfis
  const { error: profilesError } = await supabase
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

  console.log('\n👥 Criando registro de aluno...');

  // Criar registro de aluno
  const { data: studentRecord, error: studentRecordError } = await supabase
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

  const studentRecordId = studentRecord.id;
  console.log('✅ Registro de aluno criado:', studentRecordId);

  console.log('\n💪 Criando treinos...');

  // Criar treinos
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

  const { error: workoutsError } = await supabase
    .from('workouts')
    .insert(workoutInserts);

  if (workoutsError) {
    console.error('❌ Erro ao criar treinos:', workoutsError.message);
    return;
  }

  console.log('✅ 26 exercícios criados');

  console.log('\n💳 Criando assinatura...');

  // Criar assinatura
  const today = new Date();
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 25);
  const dueDate = new Date(today);
  dueDate.setDate(today.getDate() + 5);

  const { error: subscriptionError } = await supabase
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

  console.log('\n⚖️ Criando registros de peso...');

  // Criar registros de peso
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

  const { error: weightError } = await supabase
    .from('weight_logs')
    .insert(weightInserts);

  if (weightError) {
    console.error('❌ Erro ao criar registros de peso:', weightError.message);
    return;
  }

  console.log('✅ 5 registros de peso criados');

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
}

createUsers().catch(console.error);
